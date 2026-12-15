"use client";

import { createLocalStore } from "@/src/utils/createLocalStore";
import { useEffect } from "react";

const store = createLocalStore("notificationSound.v1", { enabled: true });

/** One sound per this many ms, across every open tab. */
const QUIET_MS = 1_500;
const LOCK = "notification-sound";

let context: AudioContext | null = null;

/** Browsers keep audio off until the visitor has clicked or typed once. */
const unlock = () => {
  context ??= new AudioContext();
  if (context.state !== "running") void context.resume().catch(() => undefined);
};

/** Two soft rising notes, generated so no audio file has to load. */
const chime = (audio: AudioContext) => {
  [880, 1174.66].forEach((frequency, i) => {
    const start = audio.currentTime + i * 0.13;
    const tone = audio.createOscillator();
    const volume = audio.createGain();
    tone.frequency.value = frequency;
    volume.gain.setValueAtTime(0.0001, start);
    volume.gain.exponentialRampToValueAtTime(0.18, start + 0.02);
    volume.gain.exponentialRampToValueAtTime(0.0001, start + 0.4);
    tone.connect(volume).connect(audio.destination);
    tone.start(start);
    tone.stop(start + 0.45);
  });
};

export const playNotificationSound = () => {
  if (!store.getState().enabled || context?.state !== "running") return;
  const audio = context;
  if (!navigator.locks) {
    chime(audio);
    return;
  }
  // The tab that gets the lock plays. A chat message and its notification, or
  // the same one in several tabs, therefore sound once.
  void navigator.locks.request(LOCK, { ifAvailable: true }, async (lock) => {
    if (!lock) return;
    chime(audio);
    await new Promise((resolve) => setTimeout(resolve, QUIET_MS));
  });
};

/** Use where notifications arrive: gets audio ready on the first interaction. */
export function useNotificationSound() {
  // Subscribed so that muting in another tab also mutes this one.
  store.useStore();

  useEffect(() => {
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  return playNotificationSound;
}

/** On/off choice, remembered in this browser. */
export function useSoundSetting() {
  const { enabled } = store.useStore();

  const toggle = () => {
    store.setState((s) => ({ enabled: !s.enabled }));
    unlock();
    playNotificationSound(); // a sample when turned on, silent when turned off
  };

  return { enabled, toggle };
}
