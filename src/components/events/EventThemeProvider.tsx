"use client";

import {
  createContext,
  useContext,
  useEffect,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { getEventStateWithOverride, type EventState } from "@/lib/events";

const EventContext = createContext<EventState>({ primary: null, secondary: null });

export function useEventState(): EventState {
  return useContext(EventContext);
}

const SERVER_STATE: EventState = { primary: null, secondary: null };
let cachedKey = "";
let cachedState: EventState = SERVER_STATE;

function getSnapshot(): EventState {
  const now = new Date();
  const key = `${window.location.search}|${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
  if (key !== cachedKey) {
    cachedKey = key;
    const params = new URLSearchParams(window.location.search);
    cachedState = getEventStateWithOverride(now, params.get("event"), params.get("phase"));
  }
  return cachedState;
}

function subscribe(): () => void {
  return () => {};
}

/**
 * Computes the active event on the client (visitor's local date, or the
 * ?event=&phase= override) and mirrors it onto <html data-event> for the
 * CSS accent overrides. Server snapshot is generic, so SSR HTML stays
 * indexable with no hydration mismatch; the inline pre-paint script in
 * layout already set the attributes before first paint (no colour flash).
 */
export default function EventThemeProvider({ children }: { children: ReactNode }) {
  const state = useSyncExternalStore(subscribe, getSnapshot, () => SERVER_STATE);

  useEffect(() => {
    const root = document.documentElement;
    if (state.primary) {
      root.setAttribute("data-event", state.primary.def.id);
      root.setAttribute("data-event-phase", state.primary.phase);
    } else {
      root.removeAttribute("data-event");
      root.removeAttribute("data-event-phase");
    }
  }, [state]);

  return <EventContext.Provider value={state}>{children}</EventContext.Provider>;
}
