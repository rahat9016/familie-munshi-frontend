import type { GoldenCode } from "../utils/goldenDraw";
import type { DrawAttempt } from "../hooks/useGoldenDrawStore";
import type { WinnerFormType } from "../Schema";

export interface GoldenDrawWheelProps {
  /** Called when a flick (or Spin) starts: the drawn prize, or null when no spin is allowed now. */
  onSpinStart: () => number | null;
  onSpinEnd: (prize: number) => void;
  disabled?: boolean;
}

export interface DrawPanelProps {
  attempts: DrawAttempt[];
  /** Attempt shown in the box (tab picked), or the current one. */
  shownIndex: number | null;
  onShowAttempt: (index: number) => void;
  /** The shown attempt waits for Yes / No. */
  asking: boolean;
  onAnswer: (accept: boolean) => void;
  /** Ask the name (not logged in) after Yes. */
  askName: boolean;
  onName: (values: WinnerFormType) => void;
  code?: GoldenCode;
  now: number;
  /** Why the wheel can't turn now, if it can't. */
  blockedReason?: string;
}

export interface WinnerFormProps {
  onSubmit: (values: WinnerFormType) => void;
}

export interface BalloonsProps {
  /** How many balloons (the won percent). 0 = none. */
  count: number;
  /** Changes for each new win, restarting the flight. */
  runId: string;
}
