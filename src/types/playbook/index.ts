/**
 * Development Playbook domain (Product Development → Development Playbook).
 * Spec: "Development Playbook.pdf" (updated 11.09.2026).
 * No backend yet — shapes are what the UI stores locally and what an API
 * should return later.
 */

import { ICellComment } from "../common/cellComment";

// ── Time schedules (Milestones tab) ────────────────────────────────────

export const COLLECTION_TYPES = [
  "Main Collection",
  "NOOS",
  "Capsule Collection",
  "Pre Collection",
] as const;
export type CollectionType = (typeof COLLECTION_TYPES)[number];

export const QUARTERS = ["Q1", "Q2", "Q3", "Q4"] as const;
export type Quarter = (typeof QUARTERS)[number];

/**
 * Milestones in calendar order. Each one has a fixed date; its duration is
 * the number of days until the next milestone.
 */
export const MILESTONE_KEYS = [
  "preBriefing",
  "creativeKickOff",
  "seasonalBriefing",
  "conceptMeetingFrom",
  "conceptMeetingTill",
  "materialBlockDeadline",
  "review",
  "worksheetHandover",
  "protoSampleExCountry",
  "protoMeeting",
  "protoComments",
  "smsExCountry",
  "smsMeetingFrom",
  "smsMeetingTill",
  "salesPresentation",
  "salesPeriodFrom",
  "salesPeriodTill",
  "cancellationMeeting",
  "finalOrder",
  "finalProductionWs",
  "deliveryFrom",
  "deliveryTill",
] as const;
export type MilestoneKey = (typeof MILESTONE_KEYS)[number];

export const MILESTONE_LABELS: Record<MilestoneKey, string> = {
  preBriefing: "Pre Briefing",
  creativeKickOff: "Creative Kick-Off",
  seasonalBriefing: "Seasonal Briefing",
  conceptMeetingFrom: "Concept Meeting From",
  conceptMeetingTill: "Concept Meeting Till",
  materialBlockDeadline: "Material Block Deadline",
  review: "Review",
  worksheetHandover: "Worksheet Handover to Supplier",
  protoSampleExCountry: "Proto Sample Ex Country",
  protoMeeting: "Proto Meeting From",
  protoComments: "Proto Comments to Supplier",
  smsExCountry: "SMS Ex Country",
  smsMeetingFrom: "SMS Meeting From",
  smsMeetingTill: "SMS Meeting Till",
  salesPresentation: "Sales Presentation",
  salesPeriodFrom: "Sales Period From",
  salesPeriodTill: "Sales Period Till",
  cancellationMeeting: "Cancellation Meeting",
  finalOrder: "Final Order",
  finalProductionWs: "Final Production WS",
  deliveryFrom: "Delivery Time From (Only Monday)",
  deliveryTill: "Delivery Time Till (Only Friday)",
};

/** `yyyy-MM-dd`, or "" when the milestone has no date yet. */
export type MilestoneDates = Record<MilestoneKey, string>;

export interface ITimeSchedule {
  id: string;
  /** e.g. "January 2027 (701)". Unique. */
  name: string;
  collectionType: CollectionType;
  quarter: Quarter | "";
  description: string;
  dates: MilestoneDates;
  createdAt: string;
  modifiedAt?: string;
  /** Per-cell comments on the Milestones list, keyed by column. */
  cellComments?: Record<string, ICellComment>;
}

// ── Others (custom option lists) ───────────────────────────────────────

export const APPLICATION_AREAS = [
  "Style",
  "Material",
  "Color Way",
  "Size Chart Template",
  "Care Label Info",
  "Supplier",
  "General",
] as const;
export type ApplicationArea = (typeof APPLICATION_AREAS)[number];

/**
 * One selectable value of a custom option list, e.g. "Slim" (name) in the
 * "Fit" list (type), used on Style.
 */
export interface IOtherOption {
  id: string;
  name: string;
  type: string;
  applicationArea: ApplicationArea;
  description: string;
  /** Data URLs of reference pictures, first one is the thumbnail. */
  images?: string[];
  createdAt: string;
  /** Per-cell comments on the Others list, keyed by column. */
  cellComments?: Record<string, ICellComment>;
}
