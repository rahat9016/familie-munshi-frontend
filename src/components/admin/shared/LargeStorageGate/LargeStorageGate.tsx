"use client";

import { Button } from "@/src/components/ui/button";
import { Skeleton } from "@/src/components/ui/skeleton";
import { isLargeStorageReady, loadLargeStorage } from "@/src/utils/largeStorage";
import { ReactNode, useCallback, useEffect, useState } from "react";

type LoadState = "loading" | "ready" | "failed";

/**
 * Renders pages whose data lives in this browser (see `largeStorage`) once it
 * is loaded, so they never show or save sample data in its place.
 */
export default function LargeStorageGate({ children }: { children: ReactNode }) {
  const [state, setState] = useState<LoadState>(() =>
    isLargeStorageReady() ? "ready" : "loading"
  );

  const load = useCallback(() => {
    loadLargeStorage().then(
      () => setState("ready"),
      (error) => {
        console.error("Could not load the saved data", error);
        setState("failed");
      }
    );
  }, []);

  useEffect(load, [load]);

  if (state === "ready") return children;

  if (state === "failed") {
    return (
      <div className="flex flex-col items-center gap-3 py-24 text-center text-sm text-secondary-gary">
        <p>The data saved in this browser could not be opened. Nothing was changed.</p>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setState("loading");
            load();
          }}
        >
          Try again
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4 py-4" aria-busy="true" aria-label="Loading">
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-64 w-full" />
    </div>
  );
}
