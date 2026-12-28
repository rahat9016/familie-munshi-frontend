"use client";

import { MilestoneFormType, milestoneSchema } from "@/src/components/admin/DevelopmentPlaybook/Milestones/MilestoneDetail/Schema";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/src/components/ui/dialog";
import { MilestoneDates } from "@/src/types/playbook";
import { yupResolver } from "@hookform/resolvers/yup";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import PdfActions from "../Pdf/PdfActions";
import { StyleScheduleModalProps } from "../types";
import { scheduleOverrides, styleScheduleValues } from "../utils/styleSchedule";
import StyleScheduleForm from "./Form/StyleScheduleForm";
import { buildSchedulePdf } from "./utils/schedulePdf";

/**
 * Time Schedule of one style, opened from its Properties box (no Transfer
 * needed). Dates saved here belong to this style only — the schedule in the
 * Development Playbook is never changed. "Approve" locks them (client review
 * 27.12.2026); clicking it again unlocks them.
 */
export default function StyleScheduleModal({
  articleId,
  schedule,
  overrides,
  readOnly,
  approved,
  onSave,
  onApprove,
  onClose,
}: StyleScheduleModalProps) {
  // Mounted per opening, so it always starts from the saved dates.
  const methods = useForm<MilestoneFormType>({
    resolver: yupResolver(milestoneSchema),
    defaultValues: styleScheduleValues(schedule, overrides),
  });

  const onSubmit = (data: MilestoneFormType) => {
    const next = scheduleOverrides(schedule, data.dates as MilestoneDates);
    onSave(next);
    toast.success(
      Object.keys(next).length
        ? `Time schedule dates saved for style ${articleId}`
        : `Style ${articleId} follows the playbook dates again`
    );
    onClose();
  };

  const toggleApprove = () => {
    if (approved) {
      onApprove(false);
      toast.info(`Time schedule of style ${articleId} can be changed again`);
      return;
    }
    // Approving keeps the dates on screen — they must be valid first.
    void methods.handleSubmit((data) => {
      onApprove(true, scheduleOverrides(schedule, data.dates as MilestoneDates));
      toast.success(`Time schedule of style ${articleId} approved`);
    })();
  };

  const buildPdf = () =>
    buildSchedulePdf({
      articleId,
      schedule,
      dates: methods.getValues("dates") as MilestoneDates,
      approved,
    });

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      {/* One scroll for everything: the buttons come after the dates, never on top of them. */}
      <DialogContent className="flex max-h-[94vh] flex-col gap-0 overflow-y-auto bg-white p-0 sm:max-w-5xl">
        <DialogHeader className="border-b border-light-dark px-6 py-2 pr-28 text-left">
          <DialogTitle className="text-xl font-semibold text-secondary">
            Time Schedule · <span className="text-primary">{schedule.name}</span>
          </DialogTitle>
          <DialogDescription className="text-sm text-secondary-gary">
            {readOnly
              ? `Dates of style ${articleId}. This page is locked, so they can't be changed now.`
              : approved
                ? `Dates of style ${articleId} are approved. Click "Approve" again to change them.`
                : `Change dates for style ${articleId} only — the Development Playbook keeps its own dates.`}
          </DialogDescription>
        </DialogHeader>
        {/* Beside the close (×) button. */}
        <div className="absolute right-12 top-2">
          <PdfActions build={buildPdf} fileName={`Time Schedule ${articleId} ${schedule.name}.pdf`} />
        </div>
        <FormProvider {...methods}>
          <StyleScheduleForm
            schedule={schedule}
            readOnly={readOnly || approved}
            canApprove={!readOnly}
            approved={approved}
            onSubmit={onSubmit}
            onApprove={toggleApprove}
            onCancel={onClose}
          />
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
}
