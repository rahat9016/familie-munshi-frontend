import { durationLabel, milestoneDuration, totalDuration } from "@/src/components/admin/DevelopmentPlaybook/utils/playbookUtils";
import { ITimeSchedule, MILESTONE_KEYS, MILESTONE_LABELS, MilestoneDates } from "@/src/types/playbook";
import { createPdf, decorate, NAVY, ORANGE } from "../../../utils/pdfUtils";
import { shortDate } from "../../utils/styleSchedule";

interface SchedulePdfInput {
  articleId: string;
  schedule: ITimeSchedule;
  /** The dates as the popup shows them (playbook + this style's changes). */
  dates: MilestoneDates;
  approved: boolean;
}

/** One style's Time Schedule: every milestone with its date, duration and the playbook date it replaced. */
export const buildSchedulePdf = async ({ articleId, schedule, dates, approved }: SchedulePdfInput) => {
  const { pdf, autoTable } = await createPdf();
  pdf.setFontSize(14);
  pdf.setTextColor(...NAVY);
  pdf.text(`Time Schedule · ${schedule.name}`, 12, 16);
  pdf.setFontSize(9);
  pdf.setTextColor(110);
  pdf.text(
    [
      `Style ${articleId} · ${schedule.collectionType}${schedule.quarter ? ` · ${schedule.quarter}` : ""}`,
      `Total duration ${durationLabel(totalDuration(dates))}${approved ? " · Approved" : ""}`,
    ],
    12,
    22
  );
  pdf.setDrawColor(...ORANGE);
  pdf.line(12, 29, 198, 29);

  autoTable(pdf, {
    startY: 33,
    head: [["Milestone", "Date", "Duration", "Playbook date"]],
    body: MILESTONE_KEYS.map((k) => {
      const days = milestoneDuration(dates, k);
      const changed = (dates[k] ?? "") !== (schedule.dates[k] ?? "");
      return [
        MILESTONE_LABELS[k],
        dates[k] ? shortDate(dates[k]) : "–",
        days === null ? "–" : durationLabel(days),
        changed ? shortDate(schedule.dates[k]) : "",
      ];
    }),
    styles: { fontSize: 9, cellPadding: 1.6 },
    headStyles: { fillColor: NAVY },
    columnStyles: { 0: { cellWidth: 70 }, 3: { textColor: [180, 83, 9] } },
    margin: { left: 12, right: 12 },
  });

  decorate(pdf, `Time Schedule ${articleId}`, schedule.name);
  return pdf;
};
