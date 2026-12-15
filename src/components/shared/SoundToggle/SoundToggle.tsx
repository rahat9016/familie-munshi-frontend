"use client";

import { useSoundSetting } from "@/src/hooks/useNotificationSound";
import { Volume2, VolumeX } from "lucide-react";

/** Turns the notification sound on or off. */
export default function SoundToggle({ className }: { className?: string }) {
  const { enabled, toggle } = useSoundSetting();
  const label = enabled ? "Turn sound off" : "Turn sound on";
  const Icon = enabled ? Volume2 : VolumeX;

  return (
    <button type="button" onClick={toggle} aria-label={label} title={label} className={className}>
      <Icon size={18} />
    </button>
  );
}
