import { useState, useCallback, useRef, useEffect } from 'react';
import type { EulerAngles, PathMode, SpeedMultiplier } from './types';
import { eulerToQuat } from './math/quaternion';
import type { Quat } from './math/quaternion';

interface StudioState {
  start: EulerAngles;
  target: EulerAngles;
  pathMode: PathMode;
  t: number;
  playing: boolean;
  speed: SpeedMultiplier;
  loop: boolean;
}

export function useStudio() {
  const [state, setState] = useState<StudioState>({
    start: { roll: 0, pitch: 0, yaw: 0 },
    target: { roll: 0, pitch: 0, yaw: 90 },
    pathMode: 'shortest',
    t: 0,
    playing: false,
    speed: 1,
    loop: true,
  });

  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const DURATION = 2; // seconds for one full sweep at 1x

  const startQ: Quat = eulerToQuat(state.start.roll, state.start.pitch, state.start.yaw);
  const targetQ: Quat = eulerToQuat(state.target.roll, state.target.pitch, state.target.yaw);

  const tick = useCallback((now: number) => {
    setState((prev) => {
      if (!prev.playing) return prev;
      if (lastTimeRef.current === null) {
        lastTimeRef.current = now;
        return prev;
      }
      const dt = (now - lastTimeRef.current) / 1000;
      lastTimeRef.current = now;
      const delta = (dt / DURATION) * prev.speed;
      let newT = prev.t + delta;
      if (newT >= 1) {
        if (prev.loop) {
          newT = newT % 1;
        } else {
          newT = 1;
          return { ...prev, t: newT, playing: false };
        }
      }
      return { ...prev, t: newT };
    });
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    if (state.playing) {
      lastTimeRef.current = null;
      rafRef.current = requestAnimationFrame(tick);
    } else {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    }
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [state.playing, tick]);

  const setStart = useCallback((angles: Partial<EulerAngles>) => {
    setState((prev) => ({ ...prev, start: { ...prev.start, ...angles } }));
  }, []);

  const setTarget = useCallback((angles: Partial<EulerAngles>) => {
    setState((prev) => ({ ...prev, target: { ...prev.target, ...angles } }));
  }, []);

  const setPathMode = useCallback((mode: PathMode) => {
    setState((prev) => ({ ...prev, pathMode: mode }));
  }, []);

  const setT = useCallback((t: number) => {
    setState((prev) => ({ ...prev, t }));
  }, []);

  const togglePlay = useCallback(() => {
    setState((prev) => {
      if (prev.t >= 1 && !prev.playing) {
        return { ...prev, playing: true, t: 0 };
      }
      return { ...prev, playing: !prev.playing };
    });
  }, []);

  const setSpeed = useCallback((speed: SpeedMultiplier) => {
    setState((prev) => ({ ...prev, speed }));
  }, []);

  const toggleLoop = useCallback(() => {
    setState((prev) => ({ ...prev, loop: !prev.loop }));
  }, []);

  const swap = useCallback(() => {
    setState((prev) => ({
      ...prev,
      start: prev.target,
      target: prev.start,
      t: 0,
      playing: false,
    }));
  }, []);

  const reset = useCallback(() => {
    setState((prev) => ({
      ...prev,
      start: { roll: 0, pitch: 0, yaw: 0 },
      target: { roll: 0, pitch: 0, yaw: 90 },
      t: 0,
      playing: false,
    }));
  }, []);

  const applyPreset = useCallback((start: EulerAngles, target: EulerAngles) => {
    setState((prev) => ({ ...prev, start, target, t: 0, playing: false }));
  }, []);

  return {
    ...state,
    startQ,
    targetQ,
    setStart,
    setTarget,
    setPathMode,
    setT,
    togglePlay,
    setSpeed,
    toggleLoop,
    swap,
    reset,
    applyPreset,
  };
}
