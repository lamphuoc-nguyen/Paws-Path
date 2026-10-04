import { useState, useEffect, useRef, useId } from 'react';
import { useTranslation } from 'react-i18next';
import { Minus, SendHorizontal } from 'lucide-react';
import GameIcon from './skin/GameIcon';
import apiClient from '../../services/apiClient';
import type { ProgressResponse } from '../../services/progressApi';
import { quizApi } from '../../services/quizApi';
import { localized } from '../../services/landmarkApi';
import { UI_SPRITES } from './skin/uiSkin';
import { playSfx } from '../../utils/uiSound';

type Emotion = 'idle' | 'happy' | 'surprised' | 'thinking';

export type MaiResponse =
  | { emotion: Emotion; type: 'chat'; text: string }
  | {
      emotion: Emotion;
      type: 'quiz_question';
      text: string;
      format: 'multiple_choice' | 'free_text';
      options?: string[];
    }
  | {
      emotion: Emotion;
      type: 'quiz_feedback';
      text: string;
      correct: boolean;
      questionsRemaining: number;
    };

interface Message {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface NPCDialogueBoxProps {
  selectedMapItem?: { name: string, type: string, description: string } | null;
  onQuizAnswered?: (result: { correct: boolean; streak: number }) => void;
  /** A right quiz answer the server paid for (XP is saved there, capped per day). */
  onReward?: (progress: ProgressResponse, xp: number) => void;
}

type Mode = 'chat' | 'quiz';

const EMOTION_MAP: Record<string, string> = {
  happy: '4',
  surprised: '5',
  thinking: '6',
  idle: '7'
};

const TEXT = '#2b2f45';

const SYSTEM_PROMPT = `You are Mai, a cute, energetic Vietnamese Tour Guide and Quiz Master for children!
RULE 1: Speak like a fun video game NPC (1-3 short sentences).
RULE 2: Start your first message with 'Xin chào!'.
RULE 3: When told the player clicked an item, give a fun fact and a simple quiz question.
RULE 4: Praise right answers, give hints for wrong ones.
RULE 5: You MUST express emotion via the JSON \`emotion\` field.
RULE 6: You operate in one of two modes, CHAT or QUIZ, indicated by the hidden system context in the conversation. In QUIZ mode, choose per question whether \`multiple_choice\` (3-4 short, age-appropriate options, exactly one correct) or \`free_text\` (a short factual answer a 6-10 year old could type) fits the question better.
RULE 7: You must respond with ONLY a single raw JSON object matching the schema below. No prose before or after it. No markdown code fences. No trailing commentary.
RULE 8: In \`quiz_feedback\`, always be encouraging. On a wrong answer, give a simple, concrete hint toward the right answer — never just say "wrong" or "no."
RULE 9: A quiz session is exactly 3 questions. Track how many you've asked in this session yourself using the conversation history, and set \`questionsRemaining\` accordingly in every \`quiz_feedback\` message (2, 1, then 0 on the third).
RULE 10: Never invent quiz topics unrelated to what the child has been exploring; if a map item was selected before the quiz started, prefer questions about it or the current region/topic.

Response Schema (TypeScript):
type Emotion = 'idle' | 'happy' | 'surprised' | 'thinking';

type MaiResponse =
  | { emotion: Emotion; type: 'chat'; text: string }
  | {
      emotion: Emotion;
      type: 'quiz_question';
      text: string;
      format: 'multiple_choice' | 'free_text';
      options?: string[]; // required and length 3-4 if format is multiple_choice; omit entirely if free_text
    }
  | {
      emotion: Emotion;
      type: 'quiz_feedback';
      text: string;
      correct: boolean;
      questionsRemaining: number; // 0 means the session just ended
    };
`;

// Robust parser wrapper
function parseMessage(text: string): MaiResponse {
  try {
    const parsed = JSON.parse(text) as MaiResponse;
    if (parsed.type && ['chat', 'quiz_question', 'quiz_feedback'].includes(parsed.type)) {
      return parsed;
    }
  } catch {
    // Ignore parse error and fall back
  }

  // Fallback for old prose, regex-stripped, or malformed JSON
  const match = text.match(/^\[(idle|happy|surprised|thinking)\]/i);
  if (match) {
    return { type: 'chat', emotion: match[1].toLowerCase() as Emotion, text: text.replace(match[0], '').trim() };
  }
  return { type: 'chat', emotion: 'idle', text };
}

/** Progress of the typewriter for the assistant message at index `key - 1`. */
interface TypewriterState {
  key: number;
  chars: number;
  done: boolean;
}

export default function NPCDialogueBox({ selectedMapItem, onQuizAnswered, onReward }: NPCDialogueBoxProps) {
  const { t, i18n } = useTranslation('npc');
  const inputId = useId();

  const [messages, setMessages] = useState<Message[]>(() => [
    { role: 'system', content: SYSTEM_PROMPT },
    { role: 'assistant', content: JSON.stringify({ type: 'chat', emotion: 'happy', text: t('greeting') }) }
  ]);

  const [inputText, setInputText] = useState("");
  const [typed, setTyped] = useState<TypewriterState>({ key: -1, chars: 0, done: false });
  const [isLoading, setIsLoading] = useState(false);

  // Quiz and Mode State
  const [mode, setMode] = useState<Mode>('chat');
  const [streak, setStreak] = useState(0);

  // Visibility State (Part 2)
  const [isExpanded, setIsExpanded] = useState(true);
  const autoCollapseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Animation State
  const [talkFrame, setTalkFrame] = useState(1);
  // "Continue" finishes the current line at once; the typewriter blips only while Mai is visible.
  const skipTypingRef = useRef(false);
  const expandedRef = useRef(isExpanded);
  useEffect(() => {
    expandedRef.current = isExpanded;
  }, [isExpanded]);
  const [showHistory, setShowHistory] = useState(false);

  const latestMessage = messages[messages.length - 1];
  const latestContent = latestMessage?.content;
  // Each assistant message gets its own typewriter run, keyed by its position in the log.
  const typingKey = latestMessage?.role === 'assistant' ? messages.length : null;

  // Derived from the conversation (instead of being copied into state by an effect).
  const parsedLatest = latestMessage?.role === 'assistant' ? parseMessage(latestMessage.content) : null;
  const lastAssistantMsg = parsedLatest ? latestMessage : [...messages].reverse().find(m => m.role === 'assistant');
  const parsedLastAssistant = parsedLatest ?? (lastAssistantMsg ? parseMessage(lastAssistantMsg.content) : null);
  const currentEmotion: string = parsedLastAssistant?.emotion ?? 'idle';
  const showBadge: 'correct' | 'incorrect' | null =
    parsedLastAssistant?.type === 'quiz_feedback' ? (parsedLastAssistant.correct ? 'correct' : 'incorrect') : null;

  const isCurrentRun = typingKey !== null && typed.key === typingKey;
  const isTyping = typingKey !== null && !(isCurrentRun && typed.done);
  const displayedText = parsedLatest ? (parsedLatest.text || '').slice(0, isCurrentRun ? typed.chars : 0) : '';

  // 1. Mouth Flapping Animation Loop
  useEffect(() => {
    if (!(isTyping && isExpanded)) return;
    const interval = setInterval(() => {
      setTalkFrame((prev) => (prev === 3 ? 1 : prev + 1));
    }, 150); // Mouth movement speed
    return () => {
      clearInterval(interval);
      setTalkFrame(1);
    };
  }, [isTyping, isExpanded]);

  // 2. Typewriter Effect
  useEffect(() => {
    if (typingKey === null || latestContent === undefined) return;

    const parsed = parseMessage(latestContent);
    const cleanText = parsed.text || '';
    let i = 0;
    skipTypingRef.current = false;

    const interval = setInterval(() => {
      if (skipTypingRef.current) i = cleanText.length;
      if (i < cleanText.length) {
        i++;
        // A soft blip every few letters, like a game character talking.
        if (i % 3 === 1 && expandedRef.current && cleanText[i - 1] !== ' ') playSfx('talk', 0.12);
        setTyped({ key: typingKey, chars: i, done: false });
      } else {
        clearInterval(interval);
        setTyped({ key: typingKey, chars: i, done: true });

        // Post-typing effects
        if (parsed.type === 'quiz_feedback' && parsed.questionsRemaining === 0) {
          setMode('chat');
        }
      }
    }, 30); // Typing speed

    return () => clearInterval(interval);
  }, [typingKey, latestContent]);

  const handleSend = async (textOverride?: string, isSystemHidden = false) => {
    const textToSend = textOverride || inputText;
    if (!textToSend.trim()) return;

    const newMessages = [...messages, { role: 'user', content: textToSend }] as Message[];

    if (!isSystemHidden) {
      setMessages(newMessages);
      setInputText("");
    }
    setIsLoading(true);

    if (!isSystemHidden) {
       // Only clear the auto-collapse timer, rely on the main useEffect for re-triggering
       if (autoCollapseTimerRef.current) clearTimeout(autoCollapseTimerRef.current);
    }

    try {
      const response = await apiClient.post<{ data: { content: string; xpAwarded: number; progress: ProgressResponse | null } }>(
        '/ai/chat',
        { messages: newMessages }
      );
      const { content: reply, xpAwarded, progress } = response.data.data;
      if (xpAwarded > 0 && progress) onReward?.(progress, xpAwarded);

      // Process feedback before updating messages state
      try {
        const parsedReply = JSON.parse(reply) as MaiResponse;
        if (parsedReply.type === 'quiz_feedback') {
          let newStreak = streak;
          if (parsedReply.correct) {
            newStreak += 1;
          } else {
            newStreak = 0;
          }
          setStreak(newStreak);
          onQuizAnswered?.({ correct: parsedReply.correct, streak: newStreak });
        }
      } catch {
        // Ignored, parsed in typewriter effect
      }

      setMessages([...newMessages, { role: 'assistant', content: reply }]);
    } catch (error) {
      console.error("Failed to fetch AI response:", error);
      setMessages([...newMessages, { role: 'assistant', content: JSON.stringify({ type: 'chat', emotion: 'surprised', text: t('connectionError') }) }]);
    } finally {
      setIsLoading(false);
    }
  };

  // 3. Map clicks: Mai no longer automatically pops up and sends a message on every map click.
  // The selected item is only used as context when a quiz is started (see handleStartQuiz).

  // 4. Auto-collapse Logic (Part 2)
  useEffect(() => {
    // FIX 3: Guard must include !isLoading
    if (!isTyping && !isLoading && mode === 'chat' && inputText === '' && isExpanded) {
      autoCollapseTimerRef.current = setTimeout(() => {
        setIsExpanded(false);
      }, 4000);
    }

    return () => {
      if (autoCollapseTimerRef.current) {
        clearTimeout(autoCollapseTimerRef.current);
      }
    };
  }, [isTyping, isLoading, mode, inputText, isExpanded]);

  // Quiz Button handler
  const handleStartQuiz = async () => {
    if (autoCollapseTimerRef.current) clearTimeout(autoCollapseTimerRef.current);
    setIsExpanded(true); // FIX 4: explicitly set isExpanded
    setMode('quiz');
    setStreak(0);

    // Quiz the child on what they actually found (most in need of review first), not random trivia.
    let learned: string[] = [];
    try {
      const topics = await quizApi.topics(8);
      learned = topics.map((tp) => localized(i18n.language, tp.nameVi, tp.nameEn));
    } catch {
      // No topics (offline or a brand-new player): Mai picks age-appropriate questions herself.
    }

    let context = `(System: Start a 3-question quiz session!`;
    if (selectedMapItem) {
      context += ` Prefer questions about ${selectedMapItem.name} (${selectedMapItem.type}).`;
    }
    if (learned.length > 0) {
      context += ` Only ask about things this child has already found while exploring: ${learned.join(', ')}. Use a different one for each question.`;
    }
    context += `)`;

    void handleSend(context, true);
  };

  const imageNumber = isTyping ? talkFrame : (EMOTION_MAP[currentEmotion] || '7');
  const imageSrc = `/images/AI/CHIBI_${imageNumber}.png`;

  // Determine what to render based on the latest message type if parsed correctly
  let inputPlaceholder = t('replyPlaceholder');
  let isInputDisabled = isTyping || isLoading;
  let options: string[] | undefined;

  if (parsedLatest?.type === 'quiz_question') {
    if (parsedLatest.format === 'multiple_choice') {
      if (!isTyping) options = parsedLatest.options;
      isInputDisabled = true; // Disable text input for MC
    } else if (parsedLatest.format === 'free_text') {
      inputPlaceholder = t('answerPlaceholder');
    }
  }

  // Determine displayed text
  let finalDisplayedText = displayedText;

  if (isLoading) {
    finalDisplayedText = t('thinking');
  } else if (!isTyping && latestMessage?.role !== 'assistant') {
    finalDisplayedText = parsedLastAssistant ? parsedLastAssistant.text : '';
  }

  // Screen readers get each message once, after the typewriter finishes (not every letter).
  const badgeText = showBadge ? t(showBadge) : '';
  const announcedText = isLoading
    ? t('thinking')
    : isTyping
      ? ''
      : [badgeText, finalDisplayedText].filter(Boolean).join(' ');

  const expand = () => {
    playSfx('popupOpen', 0.4);
    setIsExpanded(true);
  };
  const minimise = () => {
    playSfx('popupClose', 0.4);
    setIsExpanded(false);
  };

  // Earlier lines for the history view (the hidden "(System: ...)" prompts are left out).
  const history = messages
    .filter((m) => m.role !== 'system' && !(m.role === 'user' && m.content.startsWith('(System:')))
    .map((m) => ({ mine: m.role === 'user', text: m.role === 'assistant' ? parseMessage(m.content).text : m.content }));

  if (!isExpanded) {
    return (
      <button
        type="button"
        onClick={expand}
        aria-label={t('openChat')}
        title={t('openChat')}
        className="fixed bottom-4 right-4 z-50 min-h-[44px] min-w-[44px] rounded-2xl transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#ba464c]/60 sm:bottom-8 sm:right-8"
      >
        <img
          src="/images/AI/CHIBI_7.png"
          alt=""
          className="h-auto w-20 object-contain drop-shadow-xl sm:w-24"
          draggable="false"
        />
      </button>
    );
  }

  const canSend = !isInputDisabled && inputText.trim() !== '';

  return (
    <div className="pointer-events-none fixed inset-x-2 bottom-2 z-50 flex select-none items-end justify-end gap-2 font-sans sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-[calc(100vw-3rem)] sm:max-w-4xl">

      {/* Main Dialogue Box (visual-novel style: name tag on a rounded box) */}
      <section
        aria-label={t('speakerName')}
        className="pointer-events-auto relative z-20 min-w-0 flex-1 pt-4 drop-shadow-[0_8px_20px_rgba(0,0,0,0.35)] sm:max-w-2xl"
      >
        <span className="dlg-pill absolute left-7 top-0 z-10 flex min-h-[34px] items-center px-6 text-base font-black tracking-wide text-white">
          {t('speakerName')}
        </span>
        <button
          type="button"
          onClick={minimise}
          aria-label={t('minimise')}
          title={t('minimise')}
          className="absolute right-6 top-0 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#ba464c] shadow ring-2 ring-[#ba464c]/30 transition hover:ring-[#ba464c] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#ba464c]/60"
        >
          <Minus className="h-5 w-5" strokeWidth={3.5} aria-hidden="true" />
        </button>

        <div className="dlg-box flex flex-col gap-3 px-1 pb-0.5 pt-3 sm:px-2">
          {/* Message log */}
          <div className="flex items-start gap-2">
            <div
              role="log"
              aria-live="polite"
              aria-atomic="true"
              aria-label={t('logLabel')}
              tabIndex={0}
              className="max-h-[32vh] min-h-[72px] min-w-0 flex-1 overflow-y-auto rounded-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#ba464c]/40 sm:max-h-[40vh]"
            >
              {showHistory && history.length > 1 && (
                <ol aria-label={t('historyLabel')} className="mb-2 flex flex-col gap-1.5 border-b border-[#ba464c]/20 pb-2">
                  {history.slice(0, -1).map((m, i) => (
                    <li key={i} className={`text-sm leading-snug ${m.mine ? 'text-right text-[#646a80]' : ''}`} style={m.mine ? undefined : { color: TEXT }}>
                      <span className="font-black">{m.mine ? t('you') : t('speakerName')}: </span>
                      {m.text}
                    </li>
                  ))}
                </ol>
              )}
              {showBadge && (
                <span
                  aria-hidden="true"
                  className={`dlg-pill ${showBadge === 'correct' ? 'dlg-pill-green' : ''} mb-2 inline-flex min-h-[30px] items-center gap-1 px-3 text-sm font-extrabold text-white`}
                >
                  <GameIcon name={showBadge === 'correct' ? 'heart' : 'heartBroken'} size={20} />
                  {badgeText}
                </span>
              )}
              <p aria-hidden="true" className="text-base font-medium leading-relaxed sm:text-lg" style={{ color: TEXT }}>
                {finalDisplayedText}
                {isTyping && <span className="ml-1 inline-block h-5 w-2 animate-pulse bg-[#ba464c]/70 align-middle" />}
              </p>
              <span className="sr-only">{announcedText}</span>
            </div>

            {/* Round controls: finish the line, show earlier messages */}
            <div className="flex shrink-0 flex-col gap-1.5">
              <button
                type="button"
                onClick={() => {
                  skipTypingRef.current = true;
                }}
                disabled={!isTyping || isLoading}
                aria-label={t('skip')}
                title={t('skip')}
                className="dlg-round dlg-round-continue h-10 w-10 rounded-full transition disabled:opacity-40"
              />
              <button
                type="button"
                onClick={() => setShowHistory((v) => !v)}
                disabled={history.length < 2}
                aria-pressed={showHistory}
                aria-label={t('history')}
                title={t('history')}
                className="dlg-round dlg-round-history h-10 w-10 rounded-full transition disabled:opacity-40"
              />
            </div>
          </div>

          {/* Options Area (Multiple Choice) */}
          {options && (
            <div role="group" aria-label={t('answersLabel')} className="flex flex-col gap-2">
              {options.map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    playSfx('select', 0.4);
                    void handleSend(opt);
                  }}
                  disabled={isLoading}
                  className="dlg-choice min-h-[44px] w-full px-4 py-1 text-left text-base font-bold leading-snug transition focus-visible:outline-none"
                  style={{ color: TEXT }}
                >
                  {opt}
                </button>
              ))}
            </div>
          )}

          {/* User Input Area */}
          <div className="flex items-stretch gap-2">
            <div className="flex min-w-0 flex-1 items-center rounded-full bg-white ring-2 ring-[#ba464c]/30 focus-within:ring-[#ba464c]">
              <label htmlFor={inputId} className="sr-only">{t('inputLabel')}</label>
              <input
                id={inputId}
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !isInputDisabled && handleSend()}
                placeholder={inputPlaceholder}
                disabled={isInputDisabled}
                className="min-h-[42px] w-full min-w-0 select-text rounded-full bg-transparent px-4 text-base font-medium outline-none placeholder:text-[#646a80] disabled:cursor-not-allowed disabled:opacity-60"
                style={{ color: TEXT }}
              />
            </div>
            <button
              type="button"
              onClick={() => handleSend()}
              disabled={!canSend}
              aria-label={t('send')}
              className="dlg-pill flex min-h-[42px] min-w-[48px] shrink-0 items-center justify-center gap-1.5 px-3 font-black text-white transition enabled:hover:brightness-110 disabled:cursor-not-allowed"
            >
              <SendHorizontal className="h-5 w-5" strokeWidth={2.75} aria-hidden="true" />
              <span className="hidden sm:inline">{t('send')}</span>
            </button>
            {/* FIX 5: Quiz button disable condition */}
            <button
              type="button"
              onClick={() => {
                playSfx('select', 0.4);
                void handleStartQuiz();
              }}
              disabled={isTyping || isLoading || mode === 'quiz'}
              title={t('startQuiz')}
              className="dlg-pill dlg-pill-yellow flex min-h-[42px] shrink-0 items-center gap-1.5 px-3 font-black text-[#4a2c00] transition enabled:hover:brightness-105 disabled:cursor-not-allowed"
            >
              <img src={UI_SPRITES.star} alt="" aria-hidden="true" className="h-5 w-5" draggable="false" />
              {t('quiz')}
            </button>
          </div>
        </div>
      </section>

      {/* Character Portrait: floats above the panel on phones, sits beside it on larger screens */}
      <div className="pointer-events-none absolute bottom-full right-2 z-10 w-20 shrink-0 sm:relative sm:bottom-auto sm:right-auto sm:mb-[-1rem] sm:w-44 md:w-64">
        <img
          src={imageSrc}
          alt={t('portraitAlt')}
          className="h-auto w-full object-contain drop-shadow-2xl transition-transform duration-200"
          draggable="false"
        />
      </div>

    </div>
  );
}
