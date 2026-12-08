import { cn } from "@/src/lib/utils";
import { LucideIcon } from "lucide-react";
import { ReactNode } from "react";

/** Centered card for loading / empty / not-previewable states. */
export default function ViewerMessage({
  icon: Icon,
  title,
  children,
  spin = false,
}: {
  icon: LucideIcon;
  title: string;
  children?: ReactNode;
  spin?: boolean;
}) {
  return (
    <div className="flex size-full items-center justify-center p-6">
      <div className="flex w-full max-w-md flex-col items-center gap-3 rounded-xl bg-white px-8 py-10 text-center shadow-lg">
        <span className="flex size-14 items-center justify-center rounded-full bg-primary/10">
          <Icon className={cn("size-7 text-primary", spin && "animate-spin")} />
        </span>
        <h2 className="text-lg font-semibold text-secondary">{title}</h2>
        {children}
      </div>
    </div>
  );
}
