"use client";

import { MilestoneFormType, milestoneSchema } from "@/src/components/admin/DevelopmentPlaybook/Milestones/MilestoneDetail/Schema";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/src/components/ui/dialog";
import { MilestoneDates } from "@/src/types/playbook";
import { yupResolver } from "@hookform/resolvers/yup";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { StyleScheduleModalProps } from "../types";
import { scheduleOverrides, styleScheduleValues } from "../utils/styleSchedule";
import StyleScheduleForm from "./Form/StyleScheduleForm";

/**
 * Time Schedule of one style, opened from its Properties box (no Transfer
 * needed). Dates saved here belong to this style only — the schedule in the
 * Development Playbook is never changed.
 */
export default function StyleScheduleModal({ articleId, schedule, overrides, readOnly, onSave, onClose }: StyleScheduleModalProps) {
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

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="flex max-h-[92vh] flex-col gap-0 overflow-hidden bg-white p-0 sm:max-w-5xl">
        <DialogHeader className="border-b border-light-dark px-6 py-4 text-left">
          <DialogTitle className="text-xl font-semibold text-secondary">
            Time Schedule · <span className="text-primary">{schedule.name}</span>
          </DialogTitle>
          <DialogDescription className="text-sm text-secondary-gary">
            {readOnly
              ? `Dates of style ${articleId}. This page is locked, so they can't be changed now.`
              : `Change dates for style ${articleId} only — the Development Playbook keeps its own dates.`}
          </DialogDescription>
        </DialogHeader>
        <FormProvider {...methods}>
          <StyleScheduleForm schedule={schedule} readOnly={readOnly} onSubmit={onSubmit} onCancel={onClose} />
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
}
