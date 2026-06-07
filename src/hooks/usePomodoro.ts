import { useState, useEffect, useRef, useCallback } from 'react';
import type { PomodoroState, PomodoroMode } from '../types';

const DURATIONS: Record<PomodoroMode, number> = {
  focus: 25 * 60,
  short: 5 * 60,
  long: 15 * 60,
};

const STORAGE_KEY = 'studysync-pomodoro';

function defaultState(): PomodoroState {
  return { mode: 'focus', remaining: DURATIONS.focus, session: 1, muted: false, running: false };
}

export function usePomodoro() {
  const [state, setState] = useState<PomodoroState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as PomodoroState) : defaultState();
    } catch {
      return defaultState();
    }
  });

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, running: false }));
  }, [state]);

  useEffect(() => {
    if (state.running) {
      intervalRef.current = setInterval(() => {
        setState((s) => {
          if (s.remaining <= 1) {
            const nextSession = s.mode === 'focus' ? s.session + 1 : s.session;
            const nextMode: PomodoroMode =
              s.mode !== 'focus' ? 'focus' : nextSession % 4 === 0 ? 'long' : 'short';
            return { ...s, running: false, mode: nextMode, remaining: DURATIONS[nextMode], session: nextSession };
          }
          return { ...s, remaining: s.remaining - 1 };
        });
      }, 1000);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [state.running]);

  const play       = useCallback(() => setState((s) => ({ ...s, running: true })), []);
  const pause      = useCallback(() => setState((s) => ({ ...s, running: false })), []);
  const reset      = useCallback(() => setState((s) => ({ ...s, running: false, remaining: DURATIONS[s.mode] })), []);
  const setMode    = useCallback((mode: PomodoroMode) => setState((s) => ({ ...s, mode, remaining: DURATIONS[mode], running: false })), []);
  const toggleMute = useCallback(() => setState((s) => ({ ...s, muted: !s.muted })), []);

  const minutes  = Math.floor(state.remaining / 60).toString().padStart(2, '0');
  const seconds  = (state.remaining % 60).toString().padStart(2, '0');
  const progress = 1 - state.remaining / DURATIONS[state.mode];

  return { state, play, pause, reset, setMode, toggleMute, minutes, seconds, progress };
}
