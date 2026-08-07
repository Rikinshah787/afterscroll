export type SocialSource = "x" | "instagram" | "youtube";
export type ConnectionProvider = SocialSource | "google";

export const socialSourceLabel: Record<SocialSource, "X" | "Instagram" | "YouTube"> = {
  x: "X",
  instagram: "Instagram",
  youtube: "YouTube",
};

export type Connections = {
  x: boolean;
  instagram: boolean;
  youtube: boolean;
  google: boolean;
};

export type SyncSummary = {
  synced: number;
  todos: number;
  events: number;
  insights: number;
  needsReview: number;
  costUsd: number;
  calendarAdded: number;
  sources: Partial<Record<SocialSource, number>>;
  warnings: string[];
};

export type Insight = {
  id: string;
  tweetId: string;
  text: string;
  category: "coding" | "fitness" | "career" | "finance" | "life" | "other";
  sourceUrl: string;
  source: SocialSource;
  createdAt: string;
};

export type Todo = {
  id: string;
  tweetId: string;
  title: string;
  category: Insight["category"];
  source: SocialSource;
  done: boolean;
  createdAt: string;
};

export type EventSuggestion = {
  id: string;
  tweetId: string;
  title: string;
  startTs: string | null;
  durationMin: number;
  sourceUrl: string;
  source: SocialSource;
  added: boolean;
};

export type GoogleCalendarEvent = {
  id: string;
  title: string;
  start: string | null;
  end: string | null;
  source: SocialSource;
  sourceUrl: string | null;
  calendarUrl: string | null;
  status: string;
};

export type Economics = {
  lifetimeCostUsd: number;
  totalCalls: number;
  totalTokens: number;
};

export type AskResponse = {
  answer: string;
  sources: Array<{ text: string }>;
  costUsd: number;
};

const apiRoot = "/api/social-medoa";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${apiRoot}${path}`, {
    ...init,
    headers: {
      Accept: "application/json",
      ...init?.headers,
    },
  });
  const payload: unknown = response.headers.get("content-type")?.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    if (response.status >= 500) {
      throw new Error("Social-MeDoa is not configured yet. Add its environment values and try again.");
    }
    const message = typeof payload === "object" && payload && "error" in payload && typeof payload.error === "string"
      ? payload.error
      : `${response.status} ${response.statusText}`;
    throw new Error(message);
  }
  return payload as T;
}

function json<T>(path: string, method: "POST" | "PATCH", body: unknown): Promise<T> {
  return request<T>(path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export const socialMedoa = {
  connections: () => request<Connections>("/connections"),
  insights: () => request<{ insights: Insight[] }>("/insights"),
  todos: () => request<{ todos: Todo[] }>("/todos"),
  events: () => request<{ events: EventSuggestion[] }>("/events"),
  calendar: () => request<{ events: GoogleCalendarEvent[] }>("/calendar"),
  economics: () => request<Economics>("/economics"),
  ask: (question: string) => json<AskResponse>("/ask", "POST", { question }),
  sync: (sources: SocialSource[]) => json<SyncSummary>("/sync", "POST", { sources }),
  importInstagram: (url: string, note: string, author?: string) =>
    json<SyncSummary>("/import/instagram", "POST", { url, note, author: author || undefined }),
  setTodoDone: (id: string, done: boolean) => json(`/todos/${id}`, "PATCH", { done }),
  addEventToCalendar: (id: string) => request<{ ok: true }>(`/events/${id}/add`, { method: "POST" }),
  connectUrl: (provider: ConnectionProvider) => `${apiRoot}/connect/${provider}`,
};