import { useState, useEffect, useRef, useId } from 'react';
import { useTranslation } from 'react-i18next';
import { Minus, SendHorizontal } from 'lucide-react';
import GameIcon from './skin/GameIcon';
import apiClient from '../../services/apiClient';
import GameButton from './skin/GameButton';
import GameIconButton from './skin/GameIconButton';
import GamePanel, { GameWell } from './skin/GamePanel';
import { skinStyle } from './skin/SkinFrame';
import { buttonPiece, UI_SPRITES } from './skin/uiSkin';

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

export default function NPCDialogueBox({ selectedMapItem, onQuizAnswered }: NPCDialogueBoxProps) {
  const { t } = useTranslation('npc');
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

    const interval = setInterval(() => {
      if (i < cleanText.length) {
        i++;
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
      const response = await apiClient.post<{ data: { content: string } }>(
        '/ai/chat',
        { messages: newMessages }
      );
      const reply = response.data.data.content;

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
  const handleStartQuiz = () => {
    if (autoCollapseTimerRef.current) clearTimeout(autoCollapseTimerRef.current);
    setIsExpanded(true); // FIX 4: explicitly set isExpanded
    setMode('quiz');
    setStreak(0);

    let context = `(System: Start a 3-question quiz session!`;
    if (selectedMapItem) {
      context += ` Prefer questions about ${selectedMapItem.name} (${selectedMapItem.type}).`;
    }
    context += `)`;

    handleSend(context, true);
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

  if (!isExpanded) {
    return (
      <button
        type="button"
        onClick={() => setIsExpanded(true)}
        aria-label={t('openChat')}
        title={t('openChat')}
        className="fixed bottom-4 right-4 z-50 min-h-[44px] min-w-[44px] rounded-2xl transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300/70 sm:bottom-8 sm:right-8"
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
    <div className="pointer-events-none fixed inset-x-2 bottom-2 z-50 flex select-none items-end justify-end gap-4 font-sans sm:inset-x-auto sm:bottom-8 sm:right-8 sm:w-[calc(100vw-4rem)] sm:max-w-4xl">

      {/* Main Dialogue Box */}
      <div className="pointer-events-auto relative z-20 min-w-0 flex-1 drop-shadow-[0_8px_20px_rgba(0,0,0,0.45)] sm:max-w-2xl">
        <GamePanel
          aria-label={t('speakerName')}
          title={t('speakerName')}
          headerColor="blue"
          headerExtra={
            <GameIconButton label={t('minimise')} color="grey" onClick={() => setIsExpanded(false)}>
              <Minus strokeWidth={3.5} />
            </GameIconButton>
          }
          bodyClassName="flex flex-col gap-3 px-1.5 pb-1.5 sm:px-2 sm:pb-2"
        >
          {/* Message log */}
          <GameWell className="px-3 py-2 sm:px-4 sm:py-3">
            <div
              role="log"
              aria-live="polite"
              aria-atomic="true"
              aria-label={t('logLabel')}
              tabIndex={0}
              className="max-h-[32vh] min-h-[72px] overflow-y-auto rounded-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300/70 sm:max-h-[40vh]"
            >
              {showBadge && (
                <span
                  aria-hidden="true"
                  className="mb-2 inline-flex items-center gap-1 px-2 py-0.5 text-sm font-extrabold"
                  style={{
                    ...skinStyle(buttonPiece(showBadge === 'correct' ? 'green' : 'red', 'rectangle', 'border', 0.35)),
                    color: TEXT,
                  }}
                >
                  <GameIcon name={showBadge === 'correct' ? 'heart' : 'heartBroken'} size={20} />
                  {badgeText}
                </span>
              )}
              <p aria-hidden="true" className="text-base font-medium leading-relaxed sm:text-lg" style={{ color: TEXT }}>
                {finalDisplayedText}
                {isTyping && <span className="ml-1 inline-block h-5 w-2 animate-pulse bg-[#6b7088] align-middle" />}
              </p>
              <span className="sr-only">{announcedText}</span>
            </div>
          </GameWell>

          {/* Options Area (Multiple Choice) */}
          {options && (
            <div role="group" aria-label={t('answersLabel')} className="flex flex-col gap-2">
              {options.map((opt, idx) => (
                <GameButton
                  key={idx}
                  color="yellow"
                  onClick={() => handleSend(opt)}
                  disabled={isLoading}
                  className="w-full !justify-start py-2 text-left !text-base !normal-case !leading-snug"
                >
                  {opt}
                </GameButton>
              ))}
            </div>
          )}

          {/* User Input Area */}
          <div className="flex items-stretch gap-2">
            <GameWell className="flex min-w-0 flex-1 items-center focus-within:ring-4 focus-within:ring-sky-300/70">
              <label htmlFor={inputId} className="sr-only">{t('inputLabel')}</label>
              <input
                id={inputId}
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !isInputDisabled && handleSend()}
                placeholder={inputPlaceholder}
                disabled={isInputDisabled}
                className="min-h-[40px] w-full min-w-0 select-text bg-transparent px-2 text-base font-medium outline-none placeholder:text-[#646a80] disabled:cursor-not-allowed disabled:opacity-60"
                style={{ color: TEXT }}
              />
            </GameWell>
            <GameButton
              color="green"
              onClick={() => handleSend()}
              disabled={!canSend}
              aria-label={t('send')}
              icon={<SendHorizontal className="h-5 w-5" strokeWidth={2.75} aria-hidden="true" />}
              className="min-w-[48px] shrink-0"
            >
              <span className="hidden sm:inline">{t('send')}</span>
            </GameButton>
            {/* FIX 5: Quiz button disable condition */}
            <GameButton
              color="yellow"
              onClick={handleStartQuiz}
              disabled={isTyping || isLoading || mode === 'quiz'}
              title={t('startQuiz')}
              icon={<img src={UI_SPRITES.star} alt="" aria-hidden="true" className="h-5 w-5" draggable="false" />}
              className="shrink-0"
            >
              {t('quiz')}
            </GameButton>
          </div>
        </GamePanel>
      </div>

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
