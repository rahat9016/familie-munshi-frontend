import type { PosePoints } from "@/src/types/tryOn";

/**
 * One Euro filter (Casiez et al.): smooths jitter when still, follows fast
 * movement with little lag. One instance per coordinate.
 */
class OneEuro {
  private prev?: number;
  private dPrev = 0;
  private tPrev?: number;

  constructor(
    private readonly minCutoff: number,
    private readonly beta: number,
    private readonly dCutoff = 1
  ) {}

  private static alpha(cutoff: number, dt: number) {
    const tau = 1 / (2 * Math.PI * cutoff);
    return 1 / (1 + tau / dt);
  }

  filter(value: number, tSeconds: number): number {
    if (this.prev === undefined || this.tPrev === undefined) {
      this.prev = value;
      this.tPrev = tSeconds;
      return value;
    }
    const dt = Math.max(tSeconds - this.tPrev, 1e-3);
    const d = (value - this.prev) / dt;
    const ad = OneEuro.alpha(this.dCutoff, dt);
    this.dPrev = ad * d + (1 - ad) * this.dPrev;
    const cutoff = this.minCutoff + this.beta * Math.abs(this.dPrev);
    const a = OneEuro.alpha(cutoff, dt);
    this.prev = a * value + (1 - a) * this.prev;
    this.tPrev = tSeconds;
    return this.prev;
  }
}

/** Smooths every landmark's x/y; call reset() when the person leaves. */
export class PoseSmoother {
  private filters: { x: OneEuro; y: OneEuro }[] = [];

  constructor(
    private readonly minCutoff = 1.2,
    private readonly beta = 0.02
  ) {}

  smooth(pose: PosePoints, tSeconds: number): PosePoints {
    if (this.filters.length !== pose.length) {
      this.filters = pose.map(() => ({
        x: new OneEuro(this.minCutoff, this.beta),
        y: new OneEuro(this.minCutoff, this.beta),
      }));
    }
    return pose.map((p, i) => ({
      x: this.filters[i].x.filter(p.x, tSeconds),
      y: this.filters[i].y.filter(p.y, tSeconds),
      visibility: p.visibility,
    }));
  }

  reset() {
    this.filters = [];
  }
}
