"use client";

import { useAppSelector } from "@/src/lib/redux/hooks";
import { yupResolver } from "@hookform/resolvers/yup";
import { useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import Balloons from "./Balloons";
import DrawPanel from "./DrawPanel";
import GoldenDrawWheel from "./GoldenDrawWheel";
import { goldenDrawActions, useGoldenDrawStore } from "./hooks/useGoldenDrawStore";
import { winnerSchema, WinnerFormType } from "./Schema";
import { ATTEMPTS_PER_DAY, dayKey, drawPrize } from "./utils/goldenDraw";

/**
 * Golden Draw (client review 31.12.2026): spin the wheel up to 3 times a day
 * per account (or device), accept a discount, get a 24-hour one-time code.
 */
export default function GoldenDrawPage() {
  const { attempts: byKey, codes } = useGoldenDrawStore();
  const { id, firstName, lastName } = useAppSelector((s) => s.auth.userInformation);
  const accountName = [firstName, lastName].filter(Boolean).join(" ");

  const [now, setNow] = useState(() => Date.now());
  const [viewing, setViewing] = useState<number | null>(null);
  const [naming, setNaming] = useState(false);
  const [celebrate, setCelebrate] = useState<{ count: number; runId: string }>();
  const methods = useForm<WinnerFormType>({ resolver: yupResolver(winnerSchema), defaultValues: { name: "" } });

  // Validity countdown and the day change (attempts start again).
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(t);
  }, []);

  const key = `${id || "device"}|${dayKey(new Date(now))}`;
  const attempts = byKey[key] ?? [];
  const last = attempts.length - 1;
  const pending = last >= 0 && attempts[last].accepted === undefined;
  const acceptedToday = attempts.find((a) => a.accepted);
  const code = acceptedToday?.code ? codes.find((c) => c.code === acceptedToday.code) : undefined;

  // Box: a picked tab, else the latest attempt unless the customer said No (that empties it).
  const current =
    last >= 0 && (attempts[last].accepted !== false || attempts[last].percent === 0) ? last : null;
  const shownIndex = viewing ?? current;

  const blockedReason = acceptedToday
    ? "You accepted a discount today. Come back tomorrow for a new draw."
    : attempts.length >= ATTEMPTS_PER_DAY && !pending
      ? "All 3 attempts used today. Come back tomorrow."
      : pending
        ? "Answer Yes or No first."
        : undefined;

  const onSpinStart = () => {
    if (blockedReason) return null;
    setViewing(null);
    return drawPrize(Math.random());
  };

  const onSpinEnd = (prize: number) => {
    goldenDrawActions.addAttempt(key, prize);
    setNow(Date.now());
  };

  const win = (name: string) => {
    if (last < 0) return;
    const percent = attempts[last].percent;
    const created = goldenDrawActions.createCode(percent, name);
    goldenDrawActions.answer(key, last, true, created.code);
    setNaming(false);
    setCelebrate({ count: percent, runId: created.code });
  };

  const onAnswer = (accept: boolean) => {
    if (!pending) return;
    if (!accept) {
      goldenDrawActions.answer(key, last, false);
      setViewing(null);
      return;
    }
    if (accountName) win(accountName);
    else setNaming(true);
  };

  return (
    <div className="container py-4">
      <div data-testid="golden-draw" className="mx-auto flex max-w-5xl flex-col items-center gap-8 rounded-2xl border-2 border-secondary/80 bg-white p-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex flex-col items-center gap-2">
          <h1 className="self-start pl-6 text-2xl font-semibold text-amber-500">Golden Draw</h1>
          <GoldenDrawWheel onSpinStart={onSpinStart} onSpinEnd={onSpinEnd} disabled={!!blockedReason} />
        </div>
        <FormProvider {...methods}>
          <DrawPanel
            attempts={attempts}
            shownIndex={shownIndex}
            onShowAttempt={setViewing}
            asking={pending && shownIndex === last && !naming}
            onAnswer={onAnswer}
            askName={naming && pending}
            onName={(v) => win(v.name.trim())}
            code={code}
            now={now}
            blockedReason={blockedReason}
          />
        </FormProvider>
      </div>
      {celebrate && <Balloons count={celebrate.count} runId={celebrate.runId} />}
    </div>
  );
}
