"use client";

import type { BodyWidths, GarmentSource, PosePoints, TryOnStatus } from "@/src/types/tryOn";
import type { PoseLandmarker } from "@mediapipe/tasks-vision";
import {
  Bone,
  Camera,
  CameraOff,
  Download,
  Loader2,
  ShieldCheck,
  Sparkles,
  UserRound,
  WandSparkles,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import PhotoTryOnModal from "./PhotoTryOnModal";
import SizeMeasureBadge from "./SizeMeasureBadge";
import { TrialRoomStageProps } from "./types";
import {
  armsAway,
  BodySizeEstimator,
  measureBody,
  MeasureState,
  statureInPixels,
} from "./utils/bodySize";
import { drawGarment, drawSkeleton } from "./utils/drawGarment";
import { createGarmentSource } from "./utils/garmentSource";
import { hasTorso, measureWidths, smoothWidths, toPixels } from "./utils/garmentMesh";
import { captureFrame } from "./utils/photoTryOn";
import { PhotoReadiness, photoReadiness } from "./utils/photoReadiness";
import { FIT_RANGE_M, FitGate, FitReadiness, fitReadiness } from "./utils/fitDistance";
import { getPoseLandmarker } from "./utils/poseLandmarker";
import { PoseSmoother } from "./utils/poseSmoothing";

type GarmentState = "none" | "loading" | "ready" | "error";

const cameraErrorMessage = (err: unknown) => {
  const name = (err as DOMException | undefined)?.name;
  if (name === "NotAllowedError") return "Camera permission was denied. Allow it in the browser and try again.";
  if (name === "NotFoundError") return "No camera found on this device.";
  if (name === "NotReadableError") return "The camera is used by another app.";
  return (err as Error | undefined)?.message || "The camera could not be started.";
};

/**
 * Live try-on: camera frames → MediaPipe pose → the active product's garment
 * warped onto the body, drawn mirrored like a real mirror. Everything runs in
 * the browser; no frame leaves the device.
 */
export default function TrialRoomStage({
  garmentImageUrl,
  garmentName,
  heightCm,
  sizeLabel,
  onMeasured,
  onChangeHeight,
}: TrialRoomStageProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const landmarkerRef = useRef<PoseLandmarker | null>(null);
  const garmentRef = useRef<GarmentSource | null>(null);
  const smootherRef = useRef(new PoseSmoother());
  const poseRef = useRef<PosePoints | null>(null);
  const lastVideoTimeRef = useRef(-1);
  const bodyWidthsRef = useRef<Partial<BodyWidths>>({});
  const frameCountRef = useRef(0);
  const statusRef = useRef<TryOnStatus>("idle");
  const skeletonRef = useRef(false);

  const [status, setStatus] = useState<TryOnStatus>("idle");
  const [error, setError] = useState<string>();
  const [garmentState, setGarmentState] = useState<GarmentState>("none");
  const [garmentError, setGarmentError] = useState<string>();
  const [showSkeleton, setShowSkeleton] = useState(false);
  const [photo, setPhoto] = useState<{ blob: Blob; url: string }>();
  const [photoSeq, setPhotoSeq] = useState(0);
  const [readiness, setReadiness] = useState<PhotoReadiness>({ ok: false });
  const readinessRef = useRef<PhotoReadiness>({ ok: false });
  const [countdown, setCountdown] = useState<number | null>(null);
  const fitGateRef = useRef(new FitGate());
  const fitRef = useRef<FitReadiness>({ state: "no-person", distanceM: null });
  const [fit, setFit] = useState<FitReadiness>(fitRef.current);
  const [wearing, setWearing] = useState(false);
  const wearingRef = useRef(false);
  const countdownRef = useRef<number | null>(null);
  // Auto size: girths need the user's height as scale and a full-body view.
  const estimatorRef = useRef(new BodySizeEstimator());
  const heightRef = useRef(heightCm);
  const onMeasuredRef = useRef(onMeasured);
  const measureRef = useRef<{ state: MeasureState; progress: number }>({ state: "need-height", progress: 0 });
  const [measure, setMeasure] = useState(measureRef.current);

  const updateStatus = useCallback((next: TryOnStatus) => {
    if (statusRef.current === next) return;
    statusRef.current = next;
    setStatus(next);
  }, []);

  useEffect(() => {
    skeletonRef.current = showSkeleton;
  }, [showSkeleton]);

  useEffect(() => {
    onMeasuredRef.current = onMeasured;
  }, [onMeasured]);

  // A new height makes earlier girths wrong: measure again.
  useEffect(() => {
    heightRef.current = heightCm;
    estimatorRef.current.reset();
  }, [heightCm]);

  const remeasure = () => {
    estimatorRef.current.reset();
    onMeasuredRef.current?.(null);
  };

  // Product photo → garment cut-out + the model's pose.
  useEffect(() => {
    garmentRef.current = null;
    if (!garmentImageUrl) {
      setGarmentState("none");
      return;
    }
    let cancelled = false;
    setGarmentState("loading");
    setGarmentError(undefined);
    createGarmentSource(garmentImageUrl)
      .then((garment) => {
        if (cancelled) return;
        garmentRef.current = garment;
        setGarmentState("ready");
      })
      .catch((err: Error) => {
        if (cancelled) return;
        setGarmentState("error");
        setGarmentError(err.message);
      });
    return () => {
      cancelled = true;
    };
  }, [garmentImageUrl]);

  /** One auto-size step on this frame's (unsmoothed) silhouette widths. */
  const updateMeasure = useCallback(
    (pose: PosePoints, widths: Partial<BodyWidths>, w: number, h: number) => {
      const estimator = estimatorRef.current;
      const height = heightRef.current;
      let state: MeasureState;
      if (!height) state = "need-height";
      else if (estimator.result) state = "done";
      else if (!statureInPixels(pose, w, h)) state = "full-body";
      else if (!armsAway(pose)) state = "arms-away";
      else {
        state = "measuring";
        const sample = measureBody(pose, widths, w, h, height);
        if (sample && estimator.add(sample)) {
          state = "done";
          onMeasuredRef.current?.(estimator.result);
        }
      }
      const progress = Math.round(estimator.progress * 10) / 10;
      const prev = measureRef.current;
      if (prev.state !== state || prev.progress !== progress) {
        measureRef.current = { state, progress };
        setMeasure(measureRef.current);
      }
    },
    []
  );

  const renderFrame = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const landmarker = landmarkerRef.current;
    rafRef.current = requestAnimationFrame(renderFrame);
    if (!video || !canvas || !landmarker || video.readyState < 2) return;

    const w = video.videoWidth;
    const h = video.videoHeight;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Detect once per new camera frame; redraw the last pose in between.
    if (video.currentTime !== lastVideoTimeRef.current) {
      lastVideoTimeRef.current = video.currentTime;
      const now = performance.now();
      const result = landmarker.detectForVideo(video, now);
      const mask = result.segmentationMasks?.[0];
      try {
        const raw = result.landmarks[0] ? toPixels(result.landmarks[0], w, h) : undefined;
        if (hasTorso(raw)) {
          poseRef.current = smootherRef.current.smooth(raw!, now / 1000);
          // Body silhouette every 2nd frame: where the garment must reach.
          if (mask && frameCountRef.current++ % 2 === 0) {
            const data = mask.getAsFloat32Array();
            const sx = mask.width / w;
            const sy = mask.height / h;
            const measured = measureWidths(poseRef.current, (x, y) => {
              const xi = Math.round(x * sx);
              const yi = Math.round(y * sy);
              if (xi < 0 || yi < 0 || xi >= mask.width || yi >= mask.height) return 0;
              return data[yi * mask.width + xi];
            });
            bodyWidthsRef.current = smoothWidths(bodyWidthsRef.current, measured);
            updateMeasure(poseRef.current, measured, w, h);
          }
        } else {
          poseRef.current = null;
          smootherRef.current.reset();
          bodyWidthsRef.current = {};
        }
      } finally {
        mask?.close();
      }
    }

    // Mirror: the user sees themselves like in a real mirror.
    ctx.setTransform(-1, 0, 0, 1, w, 0);
    ctx.drawImage(video, 0, 0, w, h);

    const pose = poseRef.current;
    const now = performance.now();
    // Wear the garment only at a distance where shoulders + hips are in view.
    const fitNow = fitReadiness(pose, w, h);
    const show = fitGateRef.current.update(fitNow.state === "ok", now);
    let triangles = 0;
    if (pose) {
      if (garmentRef.current && show) {
        triangles = drawGarment(
          ctx,
          garmentRef.current,
          pose,
          fitGateRef.current.fadeIn(now),
          bodyWidthsRef.current
        );
      }
      if (skeletonRef.current) drawSkeleton(ctx, pose, bodyWidthsRef.current);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    canvas.dataset.triangles = String(triangles);
    updateStatus(pose ? "running" : "no-person");

    const prevFit = fitRef.current;
    const roundedM = fitNow.distanceM === null ? null : Math.round(fitNow.distanceM * 10) / 10;
    if (prevFit.state !== fitNow.state || prevFit.distanceM !== roundedM) {
      fitRef.current = { ...fitNow, distanceM: roundedM };
      setFit(fitRef.current);
    }
    if (wearingRef.current !== show) {
      wearingRef.current = show;
      setWearing(show);
    }

    const ready = photoReadiness(pose, w, h);
    if (ready.ok !== readinessRef.current.ok || ready.hint !== readinessRef.current.hint) {
      readinessRef.current = ready;
      setReadiness(ready);
    }
  }, [updateStatus, updateMeasure]);

  const stop = useCallback(() => {
    if (countdownRef.current !== null) window.clearInterval(countdownRef.current);
    countdownRef.current = null;
    setCountdown(null);
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    poseRef.current = null;
    smootherRef.current.reset();
    fitGateRef.current.reset();
    bodyWidthsRef.current = {};
    wearingRef.current = false;
    setWearing(false);
    lastVideoTimeRef.current = -1;
    updateStatus("idle");
  }, [updateStatus]);

  const start = async () => {
    setError(undefined);
    updateStatus("loading");
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("This browser cannot open the camera (HTTPS is required).");
      }
      const [stream, landmarker] = await Promise.all([
        navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        }),
        getPoseLandmarker("VIDEO"),
      ]);
      streamRef.current = stream;
      landmarkerRef.current = landmarker;
      const video = videoRef.current!;
      video.srcObject = stream;
      await video.play();
      renderFrame();
    } catch (err) {
      stop();
      setError(cameraErrorMessage(err));
      updateStatus("error");
    }
  };

  // Release the camera when leaving the page.
  useEffect(() => stop, [stop]);

  const snapshot = () => {
    canvasRef.current?.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "trial-room.png";
      a.click();
      URL.revokeObjectURL(url);
    }, "image/png");
  };

  // 3-2-1 so the user can pose, then freeze the frame and ask for consent.
  const takeAiPhoto = () => {
    if (countdownRef.current !== null) return;
    let n = 3;
    countdownRef.current = window.setInterval(() => {
      n -= 1;
      if (n > 0) {
        setCountdown(n);
        return;
      }
      window.clearInterval(countdownRef.current!);
      countdownRef.current = null;
      setCountdown(null);
      void capturePhoto();
    }, 1000);
    setCountdown(3);
  };

  const capturePhoto = async () => {
    if (!videoRef.current) return;
    try {
      const blob = await captureFrame(videoRef.current);
      setPhoto({ blob, url: URL.createObjectURL(blob) });
      setPhotoSeq((n) => n + 1);
    } catch {
      setError("Could not take the photo.");
    }
  };

  const closePhoto = () => {
    if (photo) URL.revokeObjectURL(photo.url);
    setPhoto(undefined);
  };

  const isLive = status === "running" || status === "no-person";

  return (
    <div
      data-testid="trial-room-stage"
      data-status={status}
      data-garment={garmentState}
      data-fit={fit.state}
      data-wearing={wearing ? "true" : "false"}
      data-measure={measure.state}
      data-size={sizeLabel ?? ""}
      className="sticky top-24 w-full h-[500px] lg:h-[600px] rounded-2xl border border-dashed border-border bg-muted/40 overflow-hidden z-10"
    >
      <video ref={videoRef} playsInline muted className="hidden" />
      <canvas
        ref={canvasRef}
        aria-label={garmentName ? `Live try-on of ${garmentName}` : "Live camera"}
        className={`absolute inset-0 size-full object-contain bg-black ${isLive ? "" : "hidden"}`}
      />

      {!isLive && (
        <div className="relative z-10 flex h-full flex-col items-center justify-center px-4 text-center">
          {status === "loading" ? (
            <Loader2 size={40} className="animate-spin text-primary" />
          ) : (
            <Camera size={40} className="text-muted-foreground" />
          )}
          <p className="mt-3 text-sm font-medium text-foreground">
            {status === "loading" ? "Starting camera and AI…" : "Live try-on"}
          </p>
          <p className="mt-1 max-w-xs text-xs text-muted-foreground">
            Stand back so your shoulders and hips are in view. Good light helps.
          </p>
          {error && (
            <p role="alert" className="mt-3 max-w-xs text-xs font-medium text-red-600">
              {error}
            </p>
          )}
          {garmentName && (
            <p className="mt-4 rounded-full bg-background/80 px-4 py-2 text-sm font-semibold text-primary backdrop-blur-sm">
              Previewing: {garmentName}
            </p>
          )}
          <button
            type="button"
            onClick={start}
            disabled={status === "loading"}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-lg transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
          >
            <Sparkles size={16} />
            Start Camera
          </button>
          <p className="mt-3 inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <ShieldCheck size={13} />
            Your video stays on this device. Nothing is uploaded.
          </p>
        </div>
      )}

      {isLive && (
        <>
          <div className="absolute left-3 top-3 z-10 flex flex-col gap-1.5">
            {garmentState === "loading" && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1 text-xs text-white">
                <Loader2 size={12} className="animate-spin" /> Preparing outfit…
              </span>
            )}
            {garmentState === "error" && (
              <span role="alert" className="rounded-full bg-red-600/90 px-3 py-1 text-xs text-white">
                {garmentError ?? "This photo cannot be tried on"}
              </span>
            )}
            {status === "running" && readiness.hint && garmentImageUrl && (wearing || garmentState !== "ready") && (
              <span
                data-testid="photo-hint"
                className={`rounded-full px-3 py-1 text-xs text-white ${readiness.ok ? "bg-black/60" : "bg-amber-600/90"}`}
              >
                {readiness.hint}
              </span>
            )}
            {status === "no-person" && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1 text-xs text-white">
                <UserRound size={12} /> Step into the frame
              </span>
            )}
          </div>

          {status === "running" && garmentState === "ready" && !wearing && fit.state !== "ok" && (
            <div
              data-testid="fit-guide"
              className="pointer-events-none absolute inset-x-0 top-1/2 z-10 mx-auto w-fit -translate-y-1/2 rounded-2xl bg-black/65 px-5 py-4 text-center text-white backdrop-blur-sm"
            >
              <p className="text-base font-semibold">{fit.hint}</p>
              {fit.distanceM !== null && (
                <p className="mt-1 text-xs text-white/80">
                  You: about {fit.distanceM.toFixed(1)} m · Best: {FIT_RANGE_M.min}–{FIT_RANGE_M.max} m
                </p>
              )}
              <DistanceMeter distanceM={fit.distanceM} />
              <p className="mt-2 text-[11px] text-white/70">
                The outfit appears when your shoulders and hips are in view.
              </p>
            </div>
          )}
          <div className="absolute right-3 top-3 z-10 flex flex-col items-end gap-1.5">
            {wearing && fit.distanceM !== null && (
              <span className="rounded-full bg-emerald-600/85 px-3 py-1 text-xs font-medium text-white">
                Good distance · about {fit.distanceM.toFixed(1)} m
              </span>
            )}
            {status === "running" && (
              <SizeMeasureBadge
                state={measure.state}
                progress={measure.progress}
                sizeLabel={sizeLabel}
                onRemeasure={remeasure}
                onChangeHeight={onChangeHeight}
              />
            )}
          </div>

          {countdown !== null && (
            <div
              aria-live="assertive"
              className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center text-8xl font-bold text-white drop-shadow-lg"
            >
              {countdown}
            </div>
          )}

          <div className="absolute inset-x-0 bottom-3 z-10 flex justify-center gap-2">
            {garmentImageUrl && (
              <button
                type="button"
                onClick={takeAiPhoto}
                disabled={status !== "running" || !readiness.ok || countdown !== null}
                title={readiness.ok ? undefined : readiness.hint}
                className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50 cursor-pointer"
              >
                <WandSparkles size={14} /> AI photo
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowSkeleton((v) => !v)}
              aria-pressed={showSkeleton}
              className="inline-flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-2 text-xs text-white hover:bg-black/75 cursor-pointer"
            >
              <Bone size={14} /> {showSkeleton ? "Hide" : "Show"} tracking
            </button>
            <button
              type="button"
              onClick={snapshot}
              className="inline-flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-2 text-xs text-white hover:bg-black/75 cursor-pointer"
            >
              <Download size={14} /> Snapshot
            </button>
            <button
              type="button"
              onClick={stop}
              className="inline-flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-2 text-xs text-white hover:bg-black/75 cursor-pointer"
            >
              <CameraOff size={14} /> Stop
            </button>
          </div>
        </>
      )}

      <PhotoTryOnModal
        key={photoSeq}
        person={photo?.blob}
        personUrl={photo?.url}
        garmentImageUrl={garmentImageUrl}
        garmentName={garmentName}
        onClose={closePhoto}
      />
    </div>
  );
}

/** 0–5 m bar with the good-distance band and a marker for the user. */
function DistanceMeter({ distanceM }: { distanceM: number | null }) {
  const MAX = 5;
  const pct = (m: number) => `${Math.min(100, Math.max(0, (m / MAX) * 100))}%`;
  return (
    <div className="relative mx-auto mt-3 mb-5 h-2 w-56 rounded-full bg-white/25" aria-hidden>
      <div
        className="absolute inset-y-0 rounded-full bg-emerald-400/80"
        style={{ left: pct(FIT_RANGE_M.min), width: `calc(${pct(FIT_RANGE_M.max)} - ${pct(FIT_RANGE_M.min)})` }}
      />
      {distanceM !== null && (
        <div
          className="absolute -top-1 size-4 -translate-x-1/2 rounded-full border-2 border-white bg-amber-400"
          style={{ left: pct(distanceM) }}
        />
      )}
      <div className="absolute -bottom-4 left-0 text-[10px] text-white/60">0 m</div>
      <div className="absolute -bottom-4 right-0 text-[10px] text-white/60">5 m</div>
    </div>
  );
}
