"use client";

import { PointerEvent, useEffect, useRef, useState } from "react";
import { GoldenDrawWheelProps } from "./types";
import { SEGMENT_DEG, SEGMENTS, targetRotation } from "./utils/goldenDraw";

const SIZE = 400;
const C = SIZE / 2;
const R_OUT = 185;
const R_IN = 150;
/** Slower flicks than this (deg/ms) only turn the wheel a bit. */
const MIN_SPEED = 0.25;

const rad = (deg: number) => ((deg - 90) * Math.PI) / 180;
/** Rounded, so server and browser print the same SVG (their trig can differ in the last digit). */
const round = (n: number) => Math.round(n * 1000) / 1000;
const at = (r: number, deg: number) => ({ x: round(C + r * Math.cos(rad(deg))), y: round(C + r * Math.sin(rad(deg))) });
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

/**
 * The Golden Draw wheel: grab it (mouse, finger, or swipe on a phone) and
 * flick it. The prize is drawn when it starts; the spin ends on it.
 */
export default function GoldenDrawWheel({ onSpinStart, onSpinEnd, disabled = false }: GoldenDrawWheelProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const rotRef = useRef(0);
  const groupRef = useRef<SVGGElement>(null);
  const drag = useRef<{ angle: number; samples: { t: number; r: number }[] } | null>(null);
  const anim = useRef<number | null>(null);
  const [spinning, setSpinning] = useState(false);
  const [hint, setHint] = useState<string>();

  const apply = (r: number) => {
    rotRef.current = r;
    groupRef.current?.setAttribute("transform", `rotate(${r} ${C} ${C})`);
  };

  useEffect(() => () => {
    if (anim.current) cancelAnimationFrame(anim.current);
  }, []);

  const pointerAngle = (e: PointerEvent) => {
    const box = svgRef.current!.getBoundingClientRect();
    return (Math.atan2(e.clientY - (box.top + box.height / 2), e.clientX - (box.left + box.width / 2)) * 180) / Math.PI;
  };

  const spin = (direction: 1 | -1, speed: number) => {
    const prize = onSpinStart();
    if (prize === null) return;
    setHint(undefined);
    setSpinning(true);
    const from = rotRef.current;
    const turns = Math.min(9, 4 + Math.round(speed * 2));
    const to = targetRotation(from, prize, direction, turns, Math.random(), Math.random());
    const duration = 4200 + Math.min(2800, speed * 1500);
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      apply(from + (to - from) * easeOut(t));
      if (t < 1) anim.current = requestAnimationFrame(step);
      else {
        anim.current = null;
        setSpinning(false);
        onSpinEnd(prize);
      }
    };
    anim.current = requestAnimationFrame(step);
  };

  const onDown = (e: PointerEvent<SVGSVGElement>) => {
    if (spinning || disabled) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { angle: pointerAngle(e), samples: [{ t: performance.now(), r: rotRef.current }] };
  };

  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    const d = drag.current;
    if (!d) return;
    const a = pointerAngle(e);
    let delta = a - d.angle;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    d.angle = a;
    apply(rotRef.current + delta);
    const now = performance.now();
    d.samples = [...d.samples.filter((s) => now - s.t < 120), { t: now, r: rotRef.current }];
  };

  const onUp = () => {
    const d = drag.current;
    drag.current = null;
    if (!d || d.samples.length < 2) return;
    const first = d.samples[0];
    const last = d.samples[d.samples.length - 1];
    const dt = last.t - first.t;
    const speed = dt > 0 ? (last.r - first.r) / dt : 0;
    if (Math.abs(speed) < MIN_SPEED) {
      setHint("Flick the wheel faster to spin it");
      return;
    }
    spin(speed > 0 ? 1 : -1, Math.abs(speed));
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative flex items-center">
        {/* Stand (stick) with the jaw pointing into the wheel. */}
        <div aria-hidden className="relative mr-[-14px] h-[440px] w-3 rounded-full border border-amber-700/40 bg-gradient-to-r from-amber-100 to-amber-200 shadow-inner">
          <div className="absolute left-1.5 top-1/2 z-10 -translate-y-1/2">
            <svg width="62" height="36" viewBox="0 0 62 36">
              <path d="M0 8 H40 L60 18 L40 28 H0 Z" fill="#f59e0b" stroke="#b45309" strokeWidth="1.5" />
            </svg>
          </div>
        </div>
        <svg
          ref={svgRef}
          data-testid="golden-wheel"
          role="img"
          aria-label="Golden Draw wheel"
          width={SIZE}
          height={SIZE}
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          className={`max-w-[80vw] select-none touch-none ${disabled ? "cursor-not-allowed opacity-80" : spinning ? "cursor-progress" : "cursor-grab active:cursor-grabbing"}`}
          style={{ height: "auto" }}
        >
          <g ref={groupRef}>
            <circle cx={C} cy={C} r={R_OUT} fill="#fff" stroke="#f59e0b" strokeWidth="6" />
            <circle cx={C} cy={C} r={R_IN} fill="#fff" stroke="#f59e0b" strokeWidth="4" />
            {SEGMENTS.map((value, i) => {
              const start = i * SEGMENT_DEG;
              const mid = start + SEGMENT_DEG / 2;
              const p1 = at(R_IN, start);
              const p2 = at(R_OUT, start);
              const label = at((R_IN + R_OUT) / 2, mid);
              return (
                <g key={i}>
                  <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="#ef4444" strokeWidth="2" strokeDasharray="2 4" />
                  <text
                    x={label.x}
                    y={label.y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    transform={`rotate(${mid} ${label.x} ${label.y})`}
                    className="fill-green-600 text-[15px] font-semibold"
                  >
                    {value}%
                  </text>
                </g>
              );
            })}
            <path
              d="M200 160 L209.4 187.1 L238 187.6 L215.2 204.9 L223.5 232.4 L200 216 L176.5 232.4 L184.8 204.9 L162 187.6 L190.6 187.1 Z"
              fill="#f97316"
            />
          </g>
        </svg>
      </div>
      <button
        type="button"
        onClick={() => spin(1, 1)}
        disabled={spinning || disabled}
        className="rounded-full border border-amber-400 px-4 py-1.5 text-xs font-medium text-amber-700 hover:bg-amber-50 disabled:opacity-50 cursor-pointer"
      >
        {spinning ? "Spinning…" : "Spin"}
      </button>
      <p aria-live="polite" className="min-h-4 text-xs text-muted-foreground">
        {hint ?? "Grab the wheel and flick it — or swipe it on your phone."}
      </p>
    </div>
  );
}
