"use client";

import { ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";
import SupportChat from "./SupportChat/SupportChat";

/** Fixed bottom-right: support chat + scroll-to-top. */
export default function FloatingActions() {
  const [chatOpen, setChatOpen] = useState(false);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 400);
    window.addEventListener("scroll", onScroll);
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <SupportChat isOpen={chatOpen} onOpenChange={setChatOpen} />

      {/* Go to top — bottom-right; fades in on scroll */}
      <div
        className={`fixed bottom-16 right-4 z-50 transition-all duration-300 ${
          showTop && !chatOpen
            ? "opacity-100 translate-y-0"
            : "pointer-events-none translate-y-2 opacity-0"
        }`}
      >
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Go to top"
          className="flex cursor-pointer items-center gap-1.5 rounded-full bg-primary/20 px-2.5 py-1 text-sm font-semibold text-primary whitespace-nowrap backdrop-blur-md transition-transform hover:scale-105 hover:bg-primary/30"
        >
          <ArrowUp size={16} /> Back to top
        </button>
      </div>
    </>
  );
}
