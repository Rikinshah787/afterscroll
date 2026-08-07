"use client";

import { useEffect, useState } from "react";
import { CalendarDays, CalendarPlus, Check, Clock3, ExternalLink, Link2 } from "lucide-react";
import {
  socialMedoa,
  socialSourceLabel,
  type EventSuggestion,
  type GoogleCalendarEvent,
} from "@/lib/socialMedoa";

function eventTime(event: EventSuggestion): string {
  if (!event.startTs) return "Tomorrow at 9:00 AM";
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(event.startTs));
}

function googleEventTime(event: GoogleCalendarEvent): string {
  if (!event.start) return "Scheduled";
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(event.start));
}

export default function CalendarPlan({
  calendarConnected,
  refreshKey = 0,
  onChanged,
}: {
  calendarConnected: boolean;
  refreshKey?: number;
  onChanged?: () => void;
}) {
  const [events, setEvents] = useState<EventSuggestion[]>([]);
  const [googleEvents, setGoogleEvents] = useState<GoogleCalendarEvent[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const calendarRequest = calendarConnected
      ? socialMedoa.calendar()
      : Promise.resolve({ events: [] as GoogleCalendarEvent[] });
    Promise.all([socialMedoa.events(), calendarRequest])
      .then(([eventResult, calendarResult]) => {
        if (!active) return;
        setEvents(eventResult.events);
        setGoogleEvents(calendarResult.events);
        setError("");
      })
      .catch((fetchError) => {
        if (active) setError(fetchError instanceof Error ? fetchError.message : "Calendar suggestions are unavailable.");
      });
    return () => {
      active = false;
    };
  }, [calendarConnected, refreshKey]);

  const addToCalendar = async (event: EventSuggestion) => {
    if (!calendarConnected) {
      window.location.assign(socialMedoa.connectUrl("google"));
      return;
    }
    setBusyId(event.id);
    setError("");
    try {
      await socialMedoa.addEventToCalendar(event.id);
      setEvents((current) => current.map((item) => item.id === event.id ? { ...item, added: true } : item));
      setGoogleEvents((await socialMedoa.calendar()).events);
      onChanged?.();
    } catch (addError) {
      setError(addError instanceof Error ? addError.message : "Calendar event could not be added.");
    } finally {
      setBusyId(null);
    }
  };

  const pendingEvents = events.filter((event) => !event.added);
  const calendarEvents = [...pendingEvents].sort((left, right) => {
    if (!left.startTs) return 1;
    if (!right.startTs) return -1;
    return new Date(left.startTs).getTime() - new Date(right.startTs).getTime();
  });

  return (
    <section className="card overflow-hidden">
      <header className="flex items-start justify-between gap-4 border-b border-border p-4">
        <div>
          <span className="panel-eyebrow">03 / Calendar</span>
          <h2 className="mt-1 text-lg font-extrabold tracking-tight">Turn saved dates into plans.</h2>
        </div>
        <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold ${
          calendarConnected ? "bg-success-bg text-success" : "bg-card-muted text-muted"
        }`}>
          <CalendarDays size={13} />
          {calendarConnected ? "Google Calendar connected" : "Connect Google Calendar"}
        </span>
      </header>

      <div className="p-4">
        {error && <p className="mb-3 text-[11px] text-muted">{error}</p>}
        {events.length === 0 && googleEvents.length === 0 && !error && (
          <p className="py-3 text-[12.5px] text-muted">
            Dates found in your saved posts will appear here as ready-to-add calendar plans.
          </p>
        )}
        {googleEvents.length > 0 && (
          <section className="mb-5">
            <div className="mb-2.5 flex items-center justify-between gap-3">
              <p className="text-[11px] font-bold text-foreground">Live Google Calendar</p>
              <span className="text-[10px] font-semibold text-success">{googleEvents.length} confirmed</span>
            </div>
            <ul className="grid gap-2.5 lg:grid-cols-2">
              {googleEvents.map((event) => (
                <li key={event.id} className="flex min-w-0 items-center gap-3 rounded-xl border border-success/20 bg-success-bg/30 p-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-success-bg text-success">
                    <CalendarDays size={17} strokeWidth={2.5} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] font-bold">{event.title}</p>
                    <p className="mt-0.5 flex items-center gap-1 text-[10.5px] text-muted">
                      <Clock3 size={11} />
                      {googleEventTime(event)}
                    </p>
                    <div className="mt-1.5 flex items-center gap-2">
                      <span className={`inline-block rounded-full px-1.5 py-0.5 text-[9px] font-bold ${
                        event.source === "youtube"
                          ? "bg-[#fee2e2] text-[#b91c1c]"
                          : event.source === "instagram"
                            ? "bg-[#fce8ef] text-[#c3315d]"
                            : "bg-primary-50 text-primary"
                      }`}>
                        {socialSourceLabel[event.source]}
                      </span>
                      {event.calendarUrl && (
                        <a
                          href={event.calendarUrl}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`Open ${event.title} in Google Calendar`}
                          title="Open in Google Calendar"
                          className="inline-flex items-center gap-1 text-[9px] font-bold text-success hover:opacity-75"
                        >
                          <ExternalLink size={10} />
                          Calendar
                        </a>
                      )}
                      {event.sourceUrl && (
                        <a
                          href={event.sourceUrl}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`Open source ${event.source === "youtube" ? "video" : "post"} for ${event.title}`}
                          title={`Open source ${event.source === "youtube" ? "video" : "post"}`}
                          className="inline-flex items-center gap-1 text-[9px] font-bold text-primary hover:text-primary-600"
                        >
                          <ExternalLink size={10} />
                          {event.source === "youtube" ? "Video" : "Post"}
                        </a>
                      )}
                    </div>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-success-bg px-2.5 py-2 text-[10px] font-bold text-success">
                    <Check size={13} strokeWidth={3} />
                    Added
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
        {pendingEvents.length > 0 && (
          <>
            <div className="mb-2.5 flex items-center justify-between gap-3">
              <p className="text-[11px] font-bold text-foreground">Ready to add</p>
              <span className="text-[10px] font-semibold text-muted">{pendingEvents.length} pending</span>
            </div>
            <ul className="grid gap-2.5 lg:grid-cols-2">
              {calendarEvents.map((event) => (
              <li key={event.id} className="flex min-w-0 items-center gap-3 rounded-xl border border-border bg-card-muted p-3">
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                  event.added ? "bg-success-bg text-success" : "bg-primary-50 text-primary"
                }`}>
                  {event.added ? <Check size={17} strokeWidth={3} /> : <CalendarDays size={17} />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12.5px] font-bold">{event.title}</p>
                  <p className="mt-0.5 flex items-center gap-1 text-[10.5px] text-muted">
                    <Clock3 size={11} />
                    {eventTime(event)} · {event.durationMin} min
                  </p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <span className={`inline-block rounded-full px-1.5 py-0.5 text-[9px] font-bold ${
                      event.source === "youtube"
                        ? "bg-[#fee2e2] text-[#b91c1c]"
                        : event.source === "instagram"
                          ? "bg-[#fce8ef] text-[#c3315d]"
                          : "bg-primary-50 text-primary"
                    }`}>
                      {socialSourceLabel[event.source]}
                    </span>
                    {event.sourceUrl !== "#" && (
                      <a
                        href={event.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Open source ${event.source === "youtube" ? "video" : "post"} for ${event.title}`}
                        title={`Open source ${event.source === "youtube" ? "video" : "post"}`}
                        className="inline-flex items-center gap-1 text-[9px] font-bold text-primary hover:text-primary-600"
                      >
                        <ExternalLink size={10} />
                        {event.source === "youtube" ? "Video" : "Post"}
                      </a>
                    )}
                  </div>
                </div>
                {event.added ? (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-success-bg px-2.5 py-2 text-[10px] font-bold text-success">
                    <Check size={13} strokeWidth={3} />
                    Added
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => addToCalendar(event)}
                    disabled={busyId === event.id}
                    aria-label={calendarConnected ? `Add ${event.title} to Google Calendar` : "Connect Google Calendar"}
                    title={calendarConnected ? `Add ${event.title} to Google Calendar` : "Connect Google Calendar"}
                    className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-foreground px-2.5 text-[10px] font-bold text-background transition-transform hover:-translate-y-0.5 disabled:opacity-50"
                  >
                    {calendarConnected ? <CalendarPlus size={13} /> : <Link2 size={13} />}
                    {busyId === event.id ? "Adding..." : calendarConnected ? "Add" : "Connect"}
                  </button>
                )}
              </li>
              ))}
            </ul>
          </>
        )}
        {googleEvents.length > 0 && (
          <p className="mt-3 flex items-center gap-1.5 text-[11px] font-semibold text-success">
            <Check size={13} strokeWidth={3} />
            Showing {googleEvents.length} event{googleEvents.length === 1 ? "" : "s"} confirmed in Google Calendar
          </p>
        )}
      </div>
    </section>
  );
}