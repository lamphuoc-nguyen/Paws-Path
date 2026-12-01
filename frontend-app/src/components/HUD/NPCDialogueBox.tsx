import { useEffect, useId, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { AudioLines, BookOpen, FastForward, Minus, SendHorizontal, Volume2, VolumeX } from 'lucide-react';

import GameIcon from './skin/GameIcon';
import apiClient from '../../services/apiClient';
import type { ProgressResponse } from '../../services/progressApi';
import { quizApi } from '../../services/quizApi';
import { localized } from '../../services/landmarkApi';
import { UI_SPRITES } from './skin/uiSkin';
import { useGamePrefs } from '../../utils/gamePrefs';
import { playSfx, playUiSound } from '../../utils/uiSound';
import { speakAsMai, stopMaiVoice, useMaiSpeaking, useMaiVoiceEnabled } from '../../utils/maiVoice';
import { resolveCultureTheme } from './npc/maiWardrobe';
import type { MaiOutfitId } from './npc/maiWardrobe';
import MaiPuppet, { PoseReactionCharm } from './npc/MaiPuppet';
import type { MaiFaceEmote, MaiPose } from './npc/MaiPuppet';
import {
  CulturalPostmark,
  MotifGlyph,
  PostcardPaperBackdrop,
  WardrobePoofBurst,
} from './npc/PostcardDialogueArt';
import './npc/postcardDialogue.css';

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
  selectedMapItem?: { name: string; type: string; description: string } | null;
  /** Currently open country ISO-2 code (e.g. 'VN', 'JP', 'KR', 'FR') for Mai's cultural outfit & postcard theme. */
  selectedCountry?: string | null;
  /** Dark starry postcard paper when weather locks the dark map style. */
  night?: boolean;
  /** Ambient motion loops (off on Low graphics tier). */
  ambient?: boolean;
  onQuizAnswered?: (result: { correct: boolean; streak: number }) => void;
  /** A right quiz answer the server paid for (XP is saved there, capped per day). */
  onReward?: (progress: ProgressResponse, xp: number) => void;
}

type Mode = 'chat' | 'quiz';

const CHOICE_LETTERS = ['A', 'B', 'C', 'D'];
const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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

export default function NPCDialogueBox({
  selectedMapItem,
  selectedCountry,
  night = false,
  ambient = true,
  onQuizAnswered,
  onReward,
}: NPCDialogueBoxProps) {
  const { t, i18n } = useTranslation('npc');
  const inputId = useId();
  const { lessonMotion } = useGamePrefs();
  const motion = lessonMotion || !reducedMotion();

  const culture = resolveCultureTheme(selectedCountry);
  const outfitName = t(`outfits.${culture.outfitKey}`);

  // Wardrobe transformation burst + brief celebratory wave whenever Mai changes outfits or greets.
  const prevOutfitRef = useRef<MaiOutfitId>(culture.outfitId);
  const [poofBurstId, setPoofBurstId] = useState(0);
  const [isPoofing, setIsPoofing] = useState(false);
  const [isWaving, setIsWaving] = useState(false);
  const waveTimerRef = useRef<number | null>(null);

  const triggerWave = (durationMs = 1500) => {
    if (waveTimerRef.current !== null) window.clearTimeout(waveTimerRef.current);
    setIsWaving(true);
    waveTimerRef.current = window.setTimeout(() => {
      waveTimerRef.current = null;
      setIsWaving(false);
    }, durationMs);
  };

  useEffect(() => {
    return () => {
      if (waveTimerRef.current !== null) window.clearTimeout(waveTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (prevOutfitRef.current === culture.outfitId) return;
    prevOutfitRef.current = culture.outfitId;
    if (!motion) return;
    playSfx('pop', 0.4);
    setPoofBurstId((n) => n + 1);
    setIsPoofing(true);
    triggerWave(1700);
    const timer = window.setTimeout(() => setIsPoofing(false), 520);
    return () => window.clearTimeout(timer);
  }, [culture.outfitId, motion]);

  const [messages, setMessages] = useState<Message[]>(() => [
    { role: 'system', content: SYSTEM_PROMPT },
    { role: 'assistant', content: JSON.stringify({ type: 'chat', emotion: 'happy', text: t('greeting') }) },
  ]);

  const [inputText, setInputText] = useState('');
  const [typed, setTyped] = useState<TypewriterState>({ key: -1, chars: 0, done: false });
  const [isLoading, setIsLoading] = useState(false);

  // Quiz and Mode State
  const [mode, setMode] = useState<Mode>('chat');
  const [streak, setStreak] = useState(0);

  // Visibility State
  const [isExpanded, setIsExpanded] = useState(true);
  const autoCollapseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Animation State
  const [talkFrame, setTalkFrame] = useState(1);
  const skipTypingRef = useRef(false);
  const expandedRef = useRef(isExpanded);
  useEffect(() => {
    expandedRef.current = isExpanded;
  }, [isExpanded]);
  const [showHistory, setShowHistory] = useState(false);

  const latestMessage = messages[messages.length - 1];
  const latestContent = latestMessage?.content;
  const typingKey = latestMessage?.role === 'assistant' ? messages.length : null;

  const parsedLatest = latestMessage?.role === 'assistant' ? parseMessage(latestMessage.content) : null;
  const lastAssistantMsg = parsedLatest ? latestMessage : [...messages].reverse().find((m) => m.role === 'assistant');
  const parsedLastAssistant = parsedLatest ?? (lastAssistantMsg ? parseMessage(lastAssistantMsg.content) : null);
  const currentEmotion: string = parsedLastAssistant?.emotion ?? 'idle';
  const showBadge: 'correct' | 'incorrect' | null =
    parsedLastAssistant?.type === 'quiz_feedback' ? (parsedLastAssistant.correct ? 'correct' : 'incorrect') : null;

  const [voiceOn, setVoiceOn] = useMaiVoiceEnabled();
  const speaking = useMaiSpeaking();
  const isMaiTalkingAloud = speaking.speaking && speaking.sourceId === 'npc-chat';

  useEffect(() => () => {
    stopMaiVoice();
  }, []);

  const isCurrentRun = typingKey !== null && typed.key === typingKey;
  const isTyping = typingKey !== null && !(isCurrentRun && typed.done);
  const displayedText = parsedLatest ? (parsedLatest.text || '').slice(0, isCurrentRun ? typed.chars : 0) : '';

  // 1. Mouth Flapping Animation Loop (synced to BOTH typewriter AND spoken voice!)
  useEffect(() => {
    if (!((isTyping || isMaiTalkingAloud) && isExpanded)) return;
    const interval = setInterval(() => {
      setTalkFrame((prev) => (prev === 3 ? 1 : prev + 1));
    }, 150);
    return () => {
      clearInterval(interval);
      setTalkFrame(1);
    };
  }, [isTyping, isMaiTalkingAloud, isExpanded]);

  // 2. Typewriter Effect + Spoken Voice Narration
  useEffect(() => {
    if (typingKey === null || latestContent === undefined) return;

    const parsed = parseMessage(latestContent);
    const cleanText = parsed.text || '';
    let i = 0;
    skipTypingRef.current = false;

    const spokeAloud =
      expandedRef.current && cleanText
        ? speakAsMai(cleanText, {
            emotion: parsed.emotion,
            langHint: i18n.language,
            sourceId: 'npc-chat',
          })
        : false;

    const interval = setInterval(() => {
      if (skipTypingRef.current) i = cleanText.length;
      if (i < cleanText.length) {
        i++;
        // Play subtle retro talk blip only when spoken voice is muted/inactive so they never clash.
        if (!spokeAloud && i % 3 === 1 && expandedRef.current && cleanText[i - 1] !== ' ') {
          playSfx('talk', 0.12);
        }
        setTyped({ key: typingKey, chars: i, done: false });
      } else {
        clearInterval(interval);
        setTyped({ key: typingKey, chars: i, done: true });

        if (parsed.type === 'quiz_feedback' && parsed.questionsRemaining === 0) {
          setMode('chat');
        }
      }
    }, 30);

    return () => clearInterval(interval);
  }, [typingKey, latestContent, i18n.language]);

  const handleSend = async (textOverride?: string, isSystemHidden = false) => {
    const textToSend = textOverride || inputText;
    if (!textToSend.trim()) return;
    stopMaiVoice();

    const newMessages = [...messages, { role: 'user', content: textToSend }] as Message[];

    if (!isSystemHidden) {
      setMessages(newMessages);
      setInputText('');
    }
    setIsLoading(true);

    if (!isSystemHidden && autoCollapseTimerRef.current) {
      clearTimeout(autoCollapseTimerRef.current);
    }

    try {
      const response = await apiClient.post<{ data: { content: string; xpAwarded: number; progress: ProgressResponse | null } }>(
        '/ai/chat',
        { messages: newMessages }
      );
      const { content: reply, xpAwarded, progress } = response.data.data;
      if (xpAwarded > 0 && progress) onReward?.(progress, xpAwarded);

      try {
        const parsedReply = JSON.parse(reply) as MaiResponse;
        if (parsedReply.type === 'quiz_feedback') {
          const newStreak = parsedReply.correct ? streak + 1 : 0;
          setStreak(newStreak);
          onQuizAnswered?.({ correct: parsedReply.correct, streak: newStreak });
        }
      } catch {
        // Ignored, parsed in typewriter effect
      }

      setMessages([...newMessages, { role: 'assistant', content: reply }]);
    } catch (error) {
      console.error('Failed to fetch AI response:', error);
      setMessages([
        ...newMessages,
        { role: 'assistant', content: JSON.stringify({ type: 'chat', emotion: 'surprised', text: t('connectionError') }) },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  // 4. Auto-collapse Logic (waits until Mai finishes speaking aloud)
  useEffect(() => {
    if (!isTyping && !isMaiTalkingAloud && !isLoading && mode === 'chat' && inputText === '' && isExpanded) {
      autoCollapseTimerRef.current = setTimeout(() => {
        setIsExpanded(false);
      }, 4000);
    }

    return () => {
      if (autoCollapseTimerRef.current) {
        clearTimeout(autoCollapseTimerRef.current);
      }
    };
  }, [isTyping, isMaiTalkingAloud, isLoading, mode, inputText, isExpanded]);

  // Quiz Button handler
  const handleStartQuiz = async () => {
    if (autoCollapseTimerRef.current) clearTimeout(autoCollapseTimerRef.current);
    setIsExpanded(true);
    setMode('quiz');
    setStreak(0);

    let learned: string[] = [];
    try {
      const topics = await quizApi.topics(8);
      learned = topics.map((tp) => localized(i18n.language, tp.nameVi, tp.nameEn));
    } catch {
      // No topics (offline or brand-new player): Mai picks age-appropriate questions herself.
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

  let inputPlaceholder = t('replyPlaceholder');
  let isInputDisabled = isTyping || isLoading;
  let options: string[] | undefined;

  if (parsedLatest?.type === 'quiz_question') {
    if (parsedLatest.format === 'multiple_choice') {
      if (!isTyping) options = parsedLatest.options;
      isInputDisabled = true;
    } else if (parsedLatest.format === 'free_text') {
      inputPlaceholder = t('answerPlaceholder');
    }
  }

  let finalDisplayedText = displayedText;
  if (isLoading) {
    finalDisplayedText = t('thinking');
  } else if (!isTyping && latestMessage?.role !== 'assistant') {
    finalDisplayedText = parsedLastAssistant ? parsedLastAssistant.text : '';
  }

  const badgeText = showBadge ? t(showBadge) : '';
  const announcedText = isLoading
    ? t('thinking')
    : isTyping
      ? ''
      : [badgeText, finalDisplayedText].filter(Boolean).join(' ');

  const expand = () => {
    playSfx('popupOpen', 0.4);
    setIsExpanded(true);
    if (motion) triggerWave(1400);
  };
  const minimise = () => {
    stopMaiVoice();
    playSfx('popupClose', 0.4);
    setIsExpanded(false);
  };

  const handleReplayOrStopVoice = () => {
    if (isMaiTalkingAloud) {
      stopMaiVoice();
      return;
    }
    const textToSpeak = parsedLastAssistant?.text || '';
    if (!textToSpeak) return;
    speakAsMai(textToSpeak, {
      emotion: currentEmotion,
      langHint: i18n.language,
      sourceId: 'npc-chat',
      force: true,
    });
  };

  // Situation-aware pose & face emote choreography for Mai.
  const resolvePerformance = (): { pose: MaiPose; emote: MaiFaceEmote } => {
    if (isLoading) return { pose: 'thinking', emote: 'thinking' };
    if (isWaving) return { pose: 'wave', emote: 'wink' };
    if (showBadge === 'correct') {
      return streak >= 2
        ? { pose: 'proud', emote: 'proud' }
        : { pose: 'celebrate', emote: 'celebrate' };
    }
    if (showBadge === 'incorrect') return { pose: 'encourage', emote: 'encourage' };
    if (currentEmotion === 'surprised') return { pose: 'surprised', emote: 'surprised' };
    if (inputText.trim().length > 0 && !isTyping) return { pose: 'listening', emote: 'curious' };
    if (isTyping || isMaiTalkingAloud) {
      const talkEmote: MaiFaceEmote =
        currentEmotion === 'happy'
          ? 'happy'
          : currentEmotion === 'thinking'
            ? 'thinking'
            : 'neutral';
      return { pose: 'talking', emote: talkEmote };
    }
    if (mode === 'quiz' && parsedLatest?.type === 'quiz_question') {
      return { pose: 'quizmaster', emote: 'wink' };
    }
    if (currentEmotion === 'thinking') return { pose: 'thinking', emote: 'thinking' };
    if (currentEmotion === 'happy') return { pose: 'idle', emote: 'happy' };
    return { pose: 'idle', emote: 'neutral' };
  };
  const { pose: activePose, emote: activeEmote } = resolvePerformance();

  const history = messages
    .filter((m) => m.role !== 'system' && !(m.role === 'user' && m.content.startsWith('(System:')))
    .map((m) => ({ mine: m.role === 'user', text: m.role === 'assistant' ? parseMessage(m.content).text : m.content }));

  const themeVars = {
    '--pc-accent': culture.accent,
    '--pc-accent-dark': culture.accentDark,
    '--pc-gold': culture.gold,
  } as CSSProperties;

  const rootClasses = [
    'pc-root',
    motion ? 'pc-motion lesson-motion' : '',
    night ? 'pc-night' : '',
    ambient ? '' : 'pc-calm',
  ].join(' ');

  if (!isExpanded) {
    return (
      <div className={rootClasses} style={themeVars}>
        <button
          type="button"
          onClick={expand}
          aria-label={t('openChat')}
          title={t('openChat')}
          className="pc-mini-btn group"
        >
          <span className="relative block w-20 sm:w-24">
            <WardrobePoofBurst motif={culture.motif} burstId={poofBurstId} />
            <MaiPuppet
              outfitId={culture.outfitId}
              pose={isWaving || isPoofing ? 'wave' : 'idle'}
              emote={isWaving || isPoofing ? 'wink' : 'neutral'}
              talking={false}
              talkFrame={1}
              poofing={isPoofing}
              ambient={ambient}
            />
          </span>
          <span
            className="-mt-2 inline-flex max-w-[132px] items-center gap-1 truncate rounded-full border border-amber-200/70 px-2.5 py-0.5 text-xs font-black leading-normal text-white shadow-md"
            style={{ background: `linear-gradient(180deg, ${culture.accent}, ${culture.accentDark})` }}
          >
            <MotifGlyph motif={culture.motif} size={13} />
            <span className="truncate">{outfitName}</span>
          </span>
        </button>
      </div>
    );
  }

  const canSend = !isInputDisabled && inputText.trim() !== '';

  return (
    <div
      className={`${rootClasses} pointer-events-none fixed inset-x-2 bottom-2 z-50 flex select-none items-end justify-end gap-1 font-sans sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-[calc(100vw-3rem)] sm:max-w-4xl`}
      style={themeVars}
    >
      {/* Main Cultural Postcard Dialogue Box */}
      <section
        aria-label={t('speakerName')}
        className="pointer-events-auto relative z-20 min-w-0 flex-1 pt-4 sm:max-w-2xl"
      >
        <div className="pc-panel">
          <PostcardPaperBackdrop />
          <CulturalPostmark city={culture.city} />

          {/* Top Cultural Silk Nameplate + Tappable Outfit Badge */}
          <div className="pc-nameplate">
            <span className="font-display text-base font-extrabold tracking-wide leading-normal">
              {t('speakerName')}
            </span>
            <button
              type="button"
              disabled={isInputDisabled || mode === 'quiz'}
              title={t('outfitTapHint', { outfit: outfitName })}
              aria-label={t('outfitTapHint', { outfit: outfitName })}
              onClick={() => {
                playSfx('select', 0.4);
                void handleSend(t('askAboutOutfit', { outfit: outfitName }));
              }}
              className="pc-outfit-chip"
            >
              <MotifGlyph motif={culture.motif} size={14} />
              <span className="max-w-[140px] truncate">{outfitName}</span>
            </button>
          </div>

          {/* Top-right floating brass control bar: Listen/Replay, Voice Mute, Skip, History, Minimise */}
          <div className="absolute -top-4 right-4 z-10 flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleReplayOrStopVoice}
              disabled={isLoading || !(parsedLastAssistant?.text)}
              aria-pressed={isMaiTalkingAloud}
              aria-label={isMaiTalkingAloud ? t('stopVoice') : t('replayVoice')}
              title={isMaiTalkingAloud ? t('stopVoice') : t('replayVoice')}
              className={`pc-round-btn ${isMaiTalkingAloud ? 'ring-2 ring-amber-300 shadow-[0_0_12px_rgba(250,204,21,0.7)]' : ''}`}
            >
              <AudioLines className={`h-4 w-4 ${isMaiTalkingAloud ? 'animate-pulse text-amber-300' : ''}`} strokeWidth={2.6} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => {
                playUiSound('switch');
                setVoiceOn(!voiceOn);
              }}
              aria-pressed={voiceOn}
              aria-label={voiceOn ? t('voiceMute') : t('voiceUnmute')}
              title={voiceOn ? t('voiceMute') : t('voiceUnmute')}
              className="pc-round-btn"
            >
              {voiceOn ? (
                <Volume2 className="h-4 w-4" strokeWidth={2.6} aria-hidden="true" />
              ) : (
                <VolumeX className="h-4 w-4 opacity-70" strokeWidth={2.6} aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                skipTypingRef.current = true;
              }}
              disabled={!isTyping || isLoading}
              aria-label={t('skip')}
              title={t('skip')}
              className="pc-round-btn"
            >
              <FastForward className="h-4 w-4" strokeWidth={2.6} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setShowHistory((v) => !v)}
              disabled={history.length < 2}
              aria-pressed={showHistory}
              aria-label={t('history')}
              title={t('history')}
              className="pc-round-btn"
            >
              <BookOpen className="h-4 w-4" strokeWidth={2.6} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={minimise}
              aria-label={t('minimise')}
              title={t('minimise')}
              className="pc-round-btn"
            >
              <Minus className="h-5 w-5" strokeWidth={3.2} aria-hidden="true" />
            </button>
          </div>

          <div className="relative z-[2] flex flex-col gap-3">
            {/* Message log (full postcard width now that controls sit cleanly along the top rim) */}
            <div
              role="log"
              aria-live="polite"
              aria-atomic="true"
              aria-label={t('logLabel')}
              tabIndex={0}
              className="scroll-slim max-h-[30vh] min-h-[72px] min-w-0 overflow-y-auto rounded-md pr-1 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/60 sm:max-h-[38vh]"
            >
              {showHistory && history.length > 1 && (
                <ol
                  aria-label={t('historyLabel')}
                  className="mb-2 flex flex-col gap-1.5 border-b border-dashed border-[var(--pc-rule)]/50 pb-2"
                >
                  {history.slice(0, -1).map((m, i) => (
                    <li
                      key={i}
                      className={`text-sm leading-snug ${m.mine ? 'text-right opacity-80' : ''}`}
                      style={{ color: m.mine ? 'var(--pc-ink2)' : 'var(--pc-ink)' }}
                    >
                      <span className="font-black">{m.mine ? t('you') : t('speakerName')}: </span>
                      {m.text}
                    </li>
                  ))}
                </ol>
              )}

              {showBadge && (
                <span
                  aria-hidden="true"
                  className={`mb-2 inline-flex min-h-[30px] items-center gap-1.5 rounded-full px-3 py-0.5 text-sm font-extrabold text-white shadow-sm ${
                    showBadge === 'correct' ? 'bg-emerald-600' : 'bg-rose-600'
                  }`}
                >
                  <GameIcon name={showBadge === 'correct' ? 'heart' : 'heartBroken'} size={18} />
                  {badgeText}
                </span>
              )}

              <p
                aria-hidden="true"
                className="text-base font-bold leading-relaxed sm:text-lg"
                style={{ color: 'var(--pc-ink)' }}
              >
                {finalDisplayedText}
                {isTyping && (
                  <span
                    className="ml-1 inline-block h-5 w-2 animate-pulse rounded-sm align-middle"
                    style={{ background: 'var(--pc-accent)' }}
                  />
                )}
              </p>
              <span className="sr-only">{announcedText}</span>
            </div>

            {/* Multiple-Choice Quiz Options */}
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
                    className="pc-choice-btn"
                  >
                    <span
                      aria-hidden="true"
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-black text-white"
                      style={{ background: 'var(--pc-accent)' }}
                    >
                      {CHOICE_LETTERS[idx] ?? idx + 1}
                    </span>
                    <span>{opt}</span>
                  </button>
                ))}
              </div>
            )}

            {/* User Reply Input + Send + Quiz */}
            <div className="flex items-stretch gap-2">
              <div className="pc-input-wrap">
                <label htmlFor={inputId} className="sr-only">
                  {t('inputLabel')}
                </label>
                <input
                  id={inputId}
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && !isInputDisabled && handleSend()}
                  placeholder={inputPlaceholder}
                  disabled={isInputDisabled}
                  className="min-h-[42px] w-full min-w-0 select-text rounded-full bg-transparent px-4 text-base font-semibold outline-none placeholder:text-[var(--pc-ink2)]/75 disabled:cursor-not-allowed disabled:opacity-60"
                  style={{ color: 'var(--pc-ink)' }}
                />
              </div>

              <button
                type="button"
                onClick={() => handleSend()}
                disabled={!canSend}
                aria-label={t('send')}
                className="pc-send-btn"
              >
                <SendHorizontal className="h-4 w-4" strokeWidth={2.75} aria-hidden="true" />
                <span className="hidden sm:inline">{t('send')}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  playSfx('select', 0.4);
                  void handleStartQuiz();
                }}
                disabled={isTyping || isLoading || mode === 'quiz'}
                title={t('startQuiz')}
                className="pc-quiz-btn"
              >
                <img src={UI_SPRITES.star} alt="" aria-hidden="true" className="h-5 w-5" draggable="false" />
                <span>{t('quiz')}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Character Portrait Stage: articulated cultural chibi Mai + situational poses & emotes */}
      <button
        type="button"
        onClick={() => {
          playSfx('pop', 0.35);
          triggerWave(1400);
        }}
        aria-label={t('portraitAlt')}
        className="pointer-events-auto absolute bottom-full right-2 z-10 w-24 shrink-0 cursor-pointer rounded-2xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/80 sm:relative sm:bottom-auto sm:right-auto sm:mb-[-1rem] sm:w-44 md:w-56"
      >
        <PoseReactionCharm pose={activePose} />
        {activePose === 'idle' || activePose === 'wave' || activePose === 'talking' || activePose === 'quizmaster' ? (
          <span className="pc-emotion-badge" aria-hidden="true">
            <MotifGlyph motif={culture.motif} size={18} />
          </span>
        ) : null}
        <WardrobePoofBurst motif={culture.motif} burstId={poofBurstId} />
        <MaiPuppet
          outfitId={culture.outfitId}
          pose={activePose}
          emote={activeEmote}
          talking={isTyping || isMaiTalkingAloud}
          talkFrame={talkFrame}
          poofing={isPoofing}
          ambient={ambient}
          alt={t('portraitAlt')}
        />
      </button>
    </div>
  );
}
