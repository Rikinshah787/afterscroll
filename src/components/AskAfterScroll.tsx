"use client";

import { FormEvent, useRef, useState } from "react";
import {
  ArrowUp,
  Bot,
  CalendarPlus,
  Check,
  MapPin,
  Mic,
  MicOff,
  Play,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import { askData, memories } from "@/lib/data";
import { socialMedoa } from "@/lib/socialMedoa";
import { XLogo } from "./icons";

type ResultMode = "opportunities" | "places" | "learning";
type ResultItem = { id: string; title: string; meta: string };

type SpeechResult = { transcript: string };

type SpeechResultEvent = {
  results: ArrayLike<ArrayLike<SpeechResult>>;
};

type SpeechRecognitionInstance = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechResultEvent) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
};

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

type SpeechWindow = Window & {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
};

const prompts: Array<{ label: string; query: string }> = [
  {
    label: "What needs action?",
    query: "What deadlines should I act on this month?",
  },
  {
    label: "Plan my weekend",
    query: "What places did I save for this weekend?",
  },
  {
    label: "What should I learn?",
    query: "What should I learn next from my saves?",
  },
];

const starterCards = [
  { memoryId: "ai-fellowship", title: "Follow a deadline", promptIndex: 0 },
  { memoryId: "best-burger", title: "Pick a plan", promptIndex: 1 },
  { memoryId: "ml-projects", title: "Make progress", promptIndex: 2 },
];

const resultSets: Record<
  ResultMode,
  {
    answer: string;
    actionLabel: string;
    completedLabel: string;
    accent: string;
    items: Array<{ id: string; title: string; meta: string }>;
  }
> = {
  opportunities: {
    answer:
      "I found three opportunities worth a look. AI Fellowship closes first on Aug 20, then the hackathon on Aug 25.",
    actionLabel: "Add the deadlines",
    completedLabel: "Dates added",
    accent: "var(--amber)",
    items: askData.answers,
  },
  places: {
    answer:
      "You saved two easy San Francisco stops. Start with the burger, then take a slow coffee at Blue Bottle in Hayes Valley.",
    actionLabel: "Make a day plan",
    completedLabel: "Plan made",
    accent: "var(--blue)",
    items: [
      { id: "best-burger", title: "Best Burger in San Francisco", meta: "Saved Jul 19" },
      { id: "blue-bottle", title: "Blue Bottle, Hayes Valley", meta: "Saved Jul 10" },
    ],
  },
  learning: {
    answer:
      "Start with one practical project, then use the attention cheat sheet when you need a clear refresher. That is a focused afternoon.",
    actionLabel: "Make a learning list",
    completedLabel: "Learning list made",
    accent: "var(--rose)",
    items: [
      { id: "ml-projects", title: "10 ML Projects to Build in 2024", meta: "Saved Jul 17" },
      { id: "attention-thread", title: "Transformer math cheat sheet", meta: "Saved Jul 12" },
    ],
  },
};

function getResultMode(query: string): ResultMode {
  const normalized = query.toLowerCase();
  if (/(place|weekend|restaurant|coffee|food|where)/.test(normalized)) {
    return "places";
  }
  if (/(learn|study|project|build|read)/.test(normalized)) {
    return "learning";
  }
  return "opportunities";
}

function ActionIcon({ mode }: { mode: ResultMode }) {
  if (mode === "places") return <MapPin size={15} />;
  if (mode === "learning") return <Sparkles size={15} />;
  return <CalendarPlus size={15} />;
}

export default function AskAfterScroll() {
  const [query, setQuery] = useState("");
  const [thinking, setThinking] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceOn, setVoiceOn] = useState(true);
  const [notice, setNotice] = useState("");
  const [mode, setMode] = useState<ResultMode | null>(null);
  const [resultItems, setResultItems] = useState<ResultItem[] | null>(null);
  const [selectedId, setSelectedId] = useState("");
  const [actionComplete, setActionComplete] = useState(false);
  const [messages, setMessages] = useState<
    Array<{ id: number; role: "assistant" | "user"; text: string }>
  >([
    {
      id: 1,
      role: "assistant",
      text: "Hi, I’m Scout. I remember the things you saved so you do not have to. What are we bringing back today?",
    },
  ]);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  const speak = (text: string) => {
    if (!("speechSynthesis" in window)) {
      setNotice("Voice playback is not available in this browser.");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.04;
    utterance.pitch = 1.05;
    window.speechSynthesis.speak(utterance);
  };

  const sendQuestion = async (nextQuery: string) => {
    const cleanedQuery = nextQuery.trim();
    if (!cleanedQuery || thinking) return;

    const nextMode = getResultMode(cleanedQuery);
    const response = resultSets[nextMode];
    setMessages((current) => [
      ...current,
      { id: Date.now(), role: "user", text: cleanedQuery },
    ]);
    setQuery("");
    setThinking(true);
    setNotice("");
    setActionComplete(false);
    setMode(null);
    setResultItems(null);

    try {
      const response = await socialMedoa.ask(cleanedQuery);
      const sources = response.sources.map((source, index) => ({
        id: `source-${index}`,
        title: source.text,
        meta: "Social-MeDoa memory",
      }));
      setMode(nextMode);
      setResultItems(sources);
      setSelectedId(sources[0]?.id ?? "");
      setMessages((current) => [
        ...current,
        { id: Date.now() + 1, role: "assistant", text: response.answer },
      ]);
      if (voiceOn) speak(response.answer);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Scout could not reach Social-MeDoa.";
      setNotice(message);
      setMessages((current) => [
        ...current,
        { id: Date.now() + 1, role: "assistant", text: "I could not reach your Social-MeDoa memory yet. Add the backend environment values, then try again." },
      ]);
    } finally {
      setThinking(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    sendQuestion(query);
  };

  const toggleListening = () => {
    if (listening) {
      recognitionRef.current?.stop();
      return;
    }

    const speechWindow = window as SpeechWindow;
    const Recognition =
      speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;

    if (!Recognition) {
      setNotice("Speech input is not available in this browser. You can still type your question.");
      return;
    }

    const recognition = new Recognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-US";
    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((result) => result[0]?.transcript ?? "")
        .join(" ")
        .trim();
      setQuery(transcript);
      if (!transcript) {
        setNotice("I did not catch that. Try again.");
        return;
      }
      setNotice("Scout is thinking...");
      void sendQuestion(transcript);
    };
    recognition.onend = () => setListening(false);
    recognition.onerror = () => {
      setListening(false);
      setNotice("I could not hear that. Check microphone permissions and try again.");
    };
    recognitionRef.current = recognition;
    setNotice("Listening… say your question naturally.");
    setListening(true);
    recognition.start();
  };

  const result = mode ? resultSets[mode] : null;
  const visibleItems = resultItems ?? [];

  return (
    <section className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-[1060px] flex-col py-2">
      <header className="flex items-center justify-between gap-5 border-b border-border pb-5">
        <div className="flex items-center gap-3">
          <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-white shadow-lg shadow-primary/20">
            <Bot size={23} strokeWidth={2.4} />
            <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-background bg-success" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold tracking-tight">Scout</h1>
              <span className="rounded-full bg-success-bg px-2 py-0.5 text-[10px] font-bold text-success">online</span>
            </div>
            <p className="mt-0.5 text-[12px] text-muted">Your saved-world companion</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setVoiceOn((current) => !current);
            window.speechSynthesis?.cancel();
          }}
          aria-label={voiceOn ? "Turn voice replies off" : "Turn voice replies on"}
          title={voiceOn ? "Turn voice replies off" : "Turn voice replies on"}
          className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-[11px] font-bold transition-colors ${
            voiceOn
              ? "border-primary bg-primary-50 text-primary"
              : "border-border bg-card text-muted hover:border-border-strong"
          }`}
        >
          {voiceOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
          Voice {voiceOn ? "on" : "off"}
        </button>
      </header>

      <div className="flex min-h-[610px] flex-1 flex-col py-8">
        <div className="custom-scroll flex flex-1 flex-col gap-5 overflow-y-auto pr-2">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex gap-3 ${message.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {message.role === "assistant" && (
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary">
                  <Bot size={16} />
                </span>
              )}
              <div
                className={`max-w-[72%] rounded-2xl px-4 py-3 text-[13px] leading-relaxed ${
                  message.role === "user"
                    ? "rounded-tr-md bg-primary text-white"
                    : "rounded-tl-md bg-card-muted text-foreground"
                }`}
              >
                <p>{message.text}</p>
                {message.role === "assistant" && message.id !== 1 && (
                  <button
                    type="button"
                    onClick={() => speak(message.text)}
                    aria-label="Read this reply aloud"
                    title="Read this reply aloud"
                    className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-muted transition-colors hover:text-primary"
                  >
                    <Volume2 size={12} />
                    Listen
                  </button>
                )}
              </div>
            </div>
          ))}

          {thinking && (
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary-50 text-primary">
                <Bot size={16} />
              </span>
              <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-md bg-card-muted px-4 py-3">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary [animation-delay:120ms]" />
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary [animation-delay:240ms]" />
              </div>
            </div>
          )}

          {messages.length === 1 && !thinking && !result && (
            <div className="animate-fade-up mx-auto my-auto w-full max-w-[730px] py-8">
              <div className="text-center">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-primary-50 text-primary">
                  <Sparkles size={19} />
                </span>
                <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.12em] text-muted">A small nudge</p>
                <h2 className="mt-2 text-2xl font-extrabold tracking-tight">Pick a thread to pull.</h2>
                <p className="mx-auto mt-2 max-w-sm text-[12.5px] leading-relaxed text-muted">
                  Your saves already hold the beginning. Let&apos;s bring one back into the day.
                </p>
              </div>

              <div className="mt-6 grid grid-cols-3 gap-3">
                {starterCards.map((card) => {
                  const prompt = prompts[card.promptIndex];
                  const memory = memories.find((entry) => entry.id === card.memoryId);
                  return (
                    <button
                      key={card.memoryId}
                      type="button"
                      onClick={() => sendQuestion(prompt.query)}
                      className="group relative min-h-[148px] overflow-hidden rounded-xl border border-border bg-card-muted bg-cover bg-center text-left shadow-sm transition-all hover:-translate-y-1 hover:border-primary hover:shadow-lg"
                      style={{ backgroundImage: `url("${memory?.media.image}")` }}
                    >
                      <span className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />
                      <span className="absolute left-3 top-3 rounded-md bg-black/45 px-1.5 py-1 text-[9px] font-bold uppercase tracking-[0.08em] text-white backdrop-blur-sm">
                        {prompt.label}
                      </span>
                      <span className="absolute inset-x-3 bottom-3">
                        <span className="block text-[13px] font-bold text-white">{card.title}</span>
                        <span className="mt-1 block line-clamp-1 text-[10px] text-white/70">{memory?.title}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {result && mode && (
            <div className="ml-11 max-w-[720px] border-l-2 pl-4" style={{ borderColor: result.accent }}>
              <p className="text-[10px] font-bold uppercase tracking-[0.09em] text-muted">Found in your saves</p>
              <div className="mt-3 flex flex-col gap-2">
                {visibleItems.length === 0 && (
                  <p className="rounded-lg bg-card-muted px-3 py-2 text-[11px] text-muted">
                    Social-MeDoa did not return matching memory snippets for this question.
                  </p>
                )}
                {visibleItems.map((item) => {
                  const memory = memories.find((entry) => entry.id === item.id);
                  const selected = selectedId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => {
                        setSelectedId(item.id);
                        setActionComplete(false);
                      }}
                      className="grid w-full grid-cols-[46px_minmax(0,1fr)_auto] items-center gap-3 rounded-lg border p-2 text-left transition-all hover:-translate-y-0.5"
                      style={{
                        borderColor: selected ? result.accent : "var(--border)",
                        background: selected ? "var(--card-muted)" : "transparent",
                      }}
                    >
                      <span
                        className="relative h-11 overflow-hidden rounded-md bg-card-muted bg-cover bg-center"
                        style={memory ? { backgroundImage: `url("${memory.media.image}")` } : undefined}
                      >
                        <span className="absolute bottom-1 left-1 flex h-3.5 w-3.5 items-center justify-center rounded bg-black/55 text-white">
                          <XLogo size={7} />
                        </span>
                        {memory?.media.type === "video" && (
                          <span className="absolute right-1 top-1 flex h-3.5 w-3.5 items-center justify-center rounded bg-black/55 text-white">
                            <Play size={7} fill="currentColor" />
                          </span>
                        )}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-[12.5px] font-bold">{item.title}</span>
                        <span className="mt-0.5 block text-[10.5px] text-muted">{item.meta}</span>
                      </span>
                      {selected && <Check size={16} strokeWidth={3} style={{ color: result.accent }} />}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 flex items-center justify-between gap-3 rounded-lg bg-card-muted px-3 py-2.5">
                <span className="min-w-0">
                  <span className="block text-[10px] font-bold uppercase tracking-[0.08em] text-muted">Next move</span>
                  <span className="mt-0.5 block truncate text-[12px] font-bold">
                    {visibleItems.find((item) => item.id === selectedId)?.title ?? "Choose a memory"}
                  </span>
                </span>
                <button
                  type="button"
                  disabled={actionComplete || !selectedId}
                  onClick={() => setActionComplete(true)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-foreground px-3 py-2 text-[11px] font-bold text-background transition-transform hover:-translate-y-0.5 disabled:opacity-75"
                >
                  {actionComplete ? <Check size={14} strokeWidth={3} /> : <ActionIcon mode={mode} />}
                  {actionComplete ? result.completedLabel : result.actionLabel}
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 border-t border-border pt-5">
          <div className="mb-3 flex flex-wrap gap-2">
            {prompts.map((prompt) => (
              <button
                key={prompt.label}
                type="button"
                disabled={thinking}
                onClick={() => sendQuestion(prompt.query)}
                className="rounded-full border border-border bg-card px-3 py-1.5 text-[11px] font-semibold text-muted transition-colors hover:border-primary hover:bg-primary-50 hover:text-primary disabled:opacity-50"
              >
                {prompt.label}
              </button>
            ))}
          </div>
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 rounded-xl border border-border bg-card p-2 shadow-sm transition-colors focus-within:border-primary"
          >
            <button
              type="button"
              onClick={toggleListening}
              aria-label={listening ? "Stop listening" : "Speak your question"}
              title={listening ? "Stop listening" : "Speak your question"}
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-colors ${
                listening ? "bg-red text-white" : "bg-primary-50 text-primary hover:bg-primary hover:text-white"
              }`}
            >
              {listening ? <MicOff size={17} /> : <Mic size={17} />}
            </button>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Ask Scout about anything you saved…"
              className="h-10 min-w-0 flex-1 bg-transparent px-1 text-[13px] font-medium outline-none placeholder:text-muted-soft"
            />
            <button
              type="submit"
              disabled={thinking || !query.trim()}
              aria-label="Send question"
              title="Send question"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary text-white transition-transform hover:-translate-y-0.5 disabled:opacity-45"
            >
              <ArrowUp size={18} strokeWidth={2.5} />
            </button>
          </form>
          <p className="mt-2 min-h-4 text-[10.5px] text-muted">
            {notice || "Tap the microphone to dictate, or type a question."}
          </p>
        </div>
      </div>
    </section>
  );
}