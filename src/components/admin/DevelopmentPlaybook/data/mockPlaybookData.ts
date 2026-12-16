import { IOtherOption, ITimeSchedule, MilestoneDates } from "@/src/types/playbook";
import { emptyDates, plusDays, shiftDates, weekdayOf } from "../utils/playbookUtils";

const SEED_DATE = "2026-09-11T08:00:00.000Z";

/** "January 2027 (701)" dates from the spec. */
const JANUARY_2027: MilestoneDates = {
  ...emptyDates(),
  creativeKickOff: "2026-01-26",
  seasonalBriefing: "2026-03-24",
  conceptMeetingFrom: "2026-05-05",
  conceptMeetingTill: "2026-05-07",
  worksheetHandover: "2026-05-22",
  protoSampleExCountry: "2026-06-22",
  protoMeeting: "2026-07-01",
  protoComments: "2026-07-13",
  smsExCountry: "2026-08-12",
  smsMeetingFrom: "2026-08-26",
  smsMeetingTill: "2026-08-31",
  salesPresentation: "2026-09-10",
  salesPeriodFrom: "2026-09-15",
  salesPeriodTill: "2026-09-25",
  cancellationMeeting: "2026-09-22",
  finalOrder: "2026-09-25",
  finalProductionWs: "2026-09-25",
  deliveryFrom: "2027-05-10",
  deliveryTill: "2027-06-11",
};

/** Move a date forward to the given weekday (0 = Sunday). */
const nextWeekday = (value: string, weekday: number) => {
  const current = weekdayOf(value);
  if (current === null) return value;
  return plusDays(value, (weekday - current + 7) % 7);
};

const monthOffset = (months: number): MilestoneDates => {
  const dates = shiftDates(JANUARY_2027, months);
  return {
    ...dates,
    deliveryFrom: nextWeekday(dates.deliveryFrom, 1),
    deliveryTill: nextWeekday(dates.deliveryTill, 5),
  };
};

const schedule = (
  id: string,
  name: string,
  collectionType: ITimeSchedule["collectionType"],
  quarter: ITimeSchedule["quarter"],
  dates: MilestoneDates
): ITimeSchedule => ({
  id,
  name,
  collectionType,
  quarter,
  description: "",
  dates,
  createdAt: SEED_DATE,
});

export const SEED_TIME_SCHEDULES: ITimeSchedule[] = [
  schedule("ts-701", "January 2027 (701)", "Main Collection", "Q1", JANUARY_2027),
  schedule("ts-702", "February 2027 (702)", "NOOS", "Q1", monthOffset(1)),
  schedule("ts-703", "March 2027 (703)", "Main Collection", "Q1", monthOffset(2)),
  schedule("ts-704", "April 2027 (704)", "Main Collection", "Q2", monthOffset(3)),
  schedule("ts-705", "May 2027 (705)", "Main Collection", "Q2", monthOffset(4)),
  schedule("ts-706", "June 2027 (706)", "Main Collection", "Q2", emptyDates()),
];

const option = (
  id: string,
  name: string,
  type: string,
  applicationArea: IOtherOption["applicationArea"],
  description = ""
): IOtherOption => ({
  id,
  name,
  type,
  applicationArea,
  description,
  createdAt: SEED_DATE,
});

export const SEED_OTHER_OPTIONS: IOtherOption[] = [
  option("oo-1", "Slim", "Fit", "Style", "Close to the body"),
  option("oo-2", "Regular", "Fit", "Style", "Standard ease"),
  option("oo-3", "Relax", "Fit", "Style", "Extra ease through body"),
  option("oo-4", "Crew Neck", "Neckline", "Style"),
  option("oo-5", "V-Neck", "Neckline", "Style"),
  option("oo-6", "Enzyme Wash", "Finish", "Material"),
  option("oo-7", "Garment Dye", "Finish", "Color Way"),
  option("oo-8", "EI", "Packing Code", "Style", "Single polybag"),
  option("oo-9", "FL", "Packing Code", "Style", "Flat packed"),
  option("oo-10", "HG", "Packing Code", "Style", "Hanging"),
  option("oo-11", "L", "Transport Mode", "Style", "Truck"),
  option("oo-12", "S", "Transport Mode", "Style", "Sea"),
  option("oo-13", "A", "Transport Mode", "Style", "Air"),
];
