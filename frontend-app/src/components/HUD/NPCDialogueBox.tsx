import { useState, useEffect, useRef } from 'react';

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

export default function NPCDialogueBox({ selectedMapItem, onQuizAnswered }: NPCDialogueBoxProps) {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'system', content: SYSTEM_PROMPT },
    { role: 'assistant', content: JSON.stringify({ type: 'chat', emotion: 'happy', text: "Xin chào! I'm Mai! Click on anything on the map, and let's explore together!" }) }
  ]);

  const [inputText, setInputText] = useState("");
  const [displayedText, setDisplayedText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // Quiz and Mode State
  const [mode, setMode] = useState<Mode>('chat');
  const [streak, setStreak] = useState(0);
  const [currentQuizMeta, setCurrentQuizMeta] = useState<{ format?: string, options?: string[] } | null>(null);
  const [showBadge, setShowBadge] = useState<'correct' | 'incorrect' | null>(null);
  
  // Visibility State (Part 2)
  const [isExpanded, setIsExpanded] = useState(true);
  const autoCollapseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const typewriterIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Animation States
  const [currentEmotion, setCurrentEmotion] = useState("idle");
  const [talkFrame, setTalkFrame] = useState(1);

  const latestMessage = messages[messages.length - 1];

  // Robust parser wrapper
  const parseMessage = (text: string): MaiResponse => {
    try {
      const parsed = JSON.parse(text) as MaiResponse;
      if (parsed.type && ['chat', 'quiz_question', 'quiz_feedback'].includes(parsed.type)) {
        return parsed;
      }
    } catch (e) {
      // Ignore parse error and fall back
    }
    
    // Fallback for old prose, regex-stripped, or malformed JSON
    const match = text.match(/^\[(idle|happy|surprised|thinking)\]/i);
    if (match) {
      return { type: 'chat', emotion: match[1].toLowerCase() as Emotion, text: text.replace(match[0], '').trim() };
    }
    return { type: 'chat', emotion: 'idle', text };
  };

  // 1. Mouth Flapping Animation Loop
  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;
    if (isTyping && isExpanded) {
      interval = setInterval(() => {
        setTalkFrame((prev) => (prev === 3 ? 1 : prev + 1));
      }, 150); // Mouth movement speed
    } else {
      setTalkFrame(1);
    }
    return () => clearInterval(interval);
  }, [isTyping, isExpanded]);

  // 2. Typewriter Effect
  useEffect(() => {
    if (latestMessage?.role === 'assistant') {
      if (typewriterIntervalRef.current) {
        clearInterval(typewriterIntervalRef.current);
        typewriterIntervalRef.current = null;
      }

      const parsed = parseMessage(latestMessage.content);
      setCurrentEmotion(parsed.emotion);
      
      // Setup Quiz Meta if applicable
      if (parsed.type === 'quiz_question') {
        setCurrentQuizMeta({ format: parsed.format, options: parsed.options });
        setShowBadge(null);
      } else if (parsed.type === 'quiz_feedback') {
        setShowBadge(parsed.correct ? 'correct' : 'incorrect');
      } else {
        setShowBadge(null);
      }
      
      setIsTyping(true);
      setDisplayedText("");
      let i = 0;
      const cleanText = parsed.text || '';
      
      typewriterIntervalRef.current = setInterval(() => {
        if (i < cleanText.length) {
          setDisplayedText(cleanText.slice(0, i + 1));
          i++;
        } else {
          if (typewriterIntervalRef.current) clearInterval(typewriterIntervalRef.current);
          typewriterIntervalRef.current = null;
          setIsTyping(false);
          
          // Post-typing effects
          if (parsed.type === 'quiz_feedback' && parsed.questionsRemaining === 0) {
            setMode('chat');
            setCurrentQuizMeta(null);
          }
        }
      }, 30); // Typing speed

      return () => {
        if (typewriterIntervalRef.current) {
          clearInterval(typewriterIntervalRef.current);
          typewriterIntervalRef.current = null;
        }
        setIsTyping(false);
      };
    }
  }, [latestMessage?.content, messages.length]);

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
      const aiBaseUrl = import.meta.env.VITE_AI_BASE_URL || 'http://localhost:8005';
      const response = await fetch(`${aiBaseUrl}/v1/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer sk-my-gateway-key`
        },
        body: JSON.stringify({
          model: 'gpt-4o',
          messages: newMessages,
          extra_body: { thinking: false }
        })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(`Server error ${response.status}: ${errData?.detail || errData?.error?.message || response.statusText}`);
      }
      const data = await response.json();
      const reply = data.choices[0].message.content;
      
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
      } catch (e) {
        // Ignored, parsed in typewriter effect
      }

      setMessages([...newMessages, { role: 'assistant', content: reply }]);
    } catch (error) {
      console.error("Failed to fetch AI response:", error);
      setMessages([...newMessages, { role: 'assistant', content: JSON.stringify({ type: 'chat', emotion: 'surprised', text: "Oh no, my map got blown away! (Connection error)" }) }]);
    } finally {
      setIsLoading(false);
    }
  };

  // 3. React to Map Clicks
  useEffect(() => {
    // Mai no longer automatically pops up and sends a message on every map click.
    /*
    if (selectedMapItem && selectedMapItem.name) {
      if (autoCollapseTimerRef.current) clearTimeout(autoCollapseTimerRef.current);
      setIsExpanded(true); // FIX 4: explicitly set isExpanded
      
      const triggerContext = `(System: The child just clicked on ${selectedMapItem.name}. It is a ${selectedMapItem.type}. Description: ${selectedMapItem.description}. Give a fun fact and ask a quick quiz question about it!)`;
      handleSend(triggerContext, true); 
    }
    */
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedMapItem]);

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

  // Determine what to render based on \`latestMessage\` type if parsed correctly
  let inputPlaceholder = "Reply to Mai...";
  let isInputDisabled = isTyping || isLoading;
  let showOptions = false;
  
  if (latestMessage?.role === 'assistant') {
    const parsed = parseMessage(latestMessage.content);
    if (parsed.type === 'quiz_question') {
      if (parsed.format === 'multiple_choice') {
        if (!isTyping) showOptions = true;
        isInputDisabled = true; // Disable text input for MC
      } else if (parsed.format === 'free_text') {
        inputPlaceholder = "Type your answer...";
      }
    }
  }

  // Determine displayed text
  let finalDisplayedText = displayedText;
  
  if (isLoading) {
    finalDisplayedText = "Hmm...";
  } else if (!isTyping && latestMessage?.role !== 'assistant') {
    const lastAssistantMsg = [...messages].reverse().find(m => m.role === 'assistant');
    finalDisplayedText = lastAssistantMsg ? parseMessage(lastAssistantMsg.content).text : '';
  }

  if (!isExpanded) {
    return (
      <div 
        className="fixed bottom-8 right-8 z-50 cursor-pointer hover:scale-105 transition-transform"
        onClick={() => setIsExpanded(true)}
      >
        <img 
          src="/images/AI/CHIBI_7.png" 
          alt="Mai Tour Guide" 
          className="w-24 h-auto object-contain drop-shadow-xl"
          draggable="false"
        />
      </div>
    );
  }

  return (
    <div className="fixed bottom-8 right-8 z-50 font-sans select-none pointer-events-none flex items-end justify-end gap-4 w-[calc(100vw-4rem)] max-w-4xl">

      {/* Main Dialogue Box */}
      <div className="relative bg-[#f8f5e6] border-[6px] border-[#2c221a] rounded-xl shadow-2xl p-6 pt-8 z-20 overflow-visible pointer-events-auto flex-1 max-w-2xl">
        
        {/* Nameplate */}
        <div className="absolute -top-4 left-4 bg-[#2c221a] border-2 border-[#b8860b] px-4 py-1 rounded shadow-md z-30 flex items-center gap-2">
          <span className="text-[#f5d061] font-black tracking-wider text-sm uppercase">
            Mai
          </span>
          {showBadge === 'correct' && <span className="bg-emerald-500 text-white text-xs px-1.5 py-0.5 rounded-full font-bold ml-2">✓ Correct!</span>}
          {showBadge === 'incorrect' && <span className="bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full font-bold ml-2">✗ Oops!</span>}
        </div>

        {/* Close Button */}
        <button 
          onClick={() => setIsExpanded(false)}
          className="absolute top-2 right-2 w-8 h-8 flex items-center justify-center rounded-full bg-slate-200/50 hover:bg-slate-300 text-slate-600 transition-colors"
        >
          ✕
        </button>

        {/* Text Area */}
        <div className="min-h-[80px] text-lg font-medium text-slate-800 leading-relaxed mb-4">
          {finalDisplayedText}
          {isTyping && <span className="inline-block w-2 h-5 bg-slate-400 animate-pulse ml-1 align-middle" />}
        </div>

        {/* Options Area (Multiple Choice) */}
        {showOptions && currentQuizMeta?.options && (
          <div className="flex flex-col gap-2 mb-4">
            {currentQuizMeta.options.map((opt, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(opt)}
                disabled={isLoading}
                className="text-left w-full px-4 py-2 bg-white border-2 border-slate-300 hover:border-amber-500 hover:bg-amber-50 rounded-lg text-slate-700 font-medium transition-colors disabled:opacity-50"
              >
                {opt}
              </button>
            ))}
          </div>
        )}

        {/* User Input Area */}
        <div className="flex gap-3 items-center border-t-2 border-slate-200 pt-4 mt-2">
          <span className="text-2xl text-slate-400">👉</span>
          <input 
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !isInputDisabled && handleSend()}
            placeholder={inputPlaceholder}
            disabled={isInputDisabled}
            className="flex-1 bg-transparent border-b-2 border-slate-300 focus:border-amber-600 outline-none px-2 py-1 text-slate-700 font-medium disabled:opacity-50 transition-colors"
          />
          {/* FIX 5: Quiz button disable condition */}
          <button
            onClick={handleStartQuiz}
            disabled={isTyping || isLoading || mode === 'quiz'}
            className="px-4 py-1.5 bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-white font-bold rounded-lg shadow-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Quiz
          </button>
        </div>
      </div>

      {/* Character Portrait */}
      <div className="relative z-10 pointer-events-none shrink-0 mb-[-1rem]">
        <img 
          src={imageSrc} 
          alt="Mai Tour Guide" 
          className="w-64 h-auto object-contain drop-shadow-2xl transition-transform duration-200"
          draggable="false"
        />
      </div>

    </div>
  );
}
