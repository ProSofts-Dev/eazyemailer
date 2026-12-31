"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

const PROMO_URL =
  "https://justrelease.app/?utm_source=eazyemailer&utm_medium=popup";
const SEEN_KEY = "justrelease-popup-seen"; // sessionStorage: once per visit
const CLICKED_KEY = "justrelease-popup-clicked"; // localStorage: never again
const OPEN_DELAY_MS = 2000;
const RETRY_MS = 1000;
const FLIP_MS = 800;

const ROWS = [
  { problem: "Update rejected by the store", solved: "Store approvals handled" },
  { problem: "App crashed. Again.", solved: "Crashes caught and fixed" },
  { problem: "Is customer data safe?", solved: "Customer data locked down" },
];

// Storage access throws when the browser blocks site data.
function readFlag(storage: "localStorage" | "sessionStorage", key: string) {
  try {
    return window[storage].getItem(key) !== null;
  } catch {
    return false;
  }
}

function writeFlag(storage: "localStorage" | "sessionStorage", key: string) {
  try {
    window[storage].setItem(key, "1");
  } catch {}
}

// Don't stack on another dialog or steal focus from someone who is typing.
function isUserBusy() {
  return (
    document.querySelector('[role="dialog"], [role="alertdialog"]') !== null ||
    document.activeElement?.matches(
      "input, textarea, select, [contenteditable='true']"
    ) === true
  );
}

export function JustReleasePopup() {
  const [open, setOpen] = useState(false);
  const [solvedCount, setSolvedCount] = useState(0);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (
      readFlag("localStorage", CLICKED_KEY) ||
      readFlag("sessionStorage", SEEN_KEY)
    ) {
      return;
    }

    let timer: ReturnType<typeof setTimeout>;
    const tryOpen = () => {
      if (isUserBusy()) {
        timer = setTimeout(tryOpen, RETRY_MS);
        return;
      }
      writeFlag("sessionStorage", SEEN_KEY);
      setOpen(true);
    };
    timer = setTimeout(tryOpen, OPEN_DELAY_MS);
    return () => clearTimeout(timer);
  }, []);

  // Turn the problems into solved items one at a time.
  useEffect(() => {
    if (!open || solvedCount >= ROWS.length) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setSolvedCount(ROWS.length);
      return;
    }
    const timer = setTimeout(
      () => setSolvedCount((count) => count + 1),
      solvedCount === 0 ? FLIP_MS * 2 : FLIP_MS
    );
    return () => clearTimeout(timer);
  }, [open, solvedCount]);

  const handleVisit = () => {
    writeFlag("localStorage", CLICKED_KEY);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        ref={contentRef}
        tabIndex={-1}
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          contentRef.current?.focus();
        }}
        className="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md gap-0 overflow-y-auto rounded-2xl border-0 bg-[#f9f9f9] p-0 text-[#262626] shadow-[0_0_90px_-10px_rgba(250,93,25,0.6)] outline-none sm:rounded-2xl"
      >
        <div
          aria-hidden="true"
          className="bg-[#fa5d19] bg-[linear-gradient(rgba(74,16,0,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(74,16,0,0.12)_1px,transparent_1px)] bg-[size:24px_24px] px-6 pb-6 pt-12 sm:px-10"
        >
          <div className="space-y-2">
            {ROWS.map((row, index) => {
              const solved = index < solvedCount;
              return (
                <div
                  key={row.problem}
                  className={cn(
                    "flex items-center gap-3 rounded-lg bg-white px-4 py-3 text-sm font-medium shadow-md transition-all duration-500 motion-reduce:transition-none",
                    solved
                      ? "text-[#262626]"
                      : cn("text-[#c62828]", index % 2 ? "rotate-1" : "-rotate-1")
                  )}
                >
                  <span
                    className={cn(
                      "flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-white transition-colors duration-500",
                      solved ? "bg-[#17924f]" : "bg-[#c62828]"
                    )}
                  >
                    {solved ? (
                      <Check className="h-3 w-3" strokeWidth={3} />
                    ) : (
                      <X className="h-3 w-3" strokeWidth={3} />
                    )}
                  </span>
                  {solved ? row.solved : row.problem}
                </div>
              );
            })}
          </div>
        </div>

        <div className="px-6 pb-5 pt-6 text-center sm:px-10">
          <p className="text-sm font-bold text-[#262626]">JustRelease</p>
          <DialogTitle className="mt-2 text-3xl font-medium leading-tight tracking-tight">
            AI built your app.
            <br />
            Who is running it?
          </DialogTitle>
          <DialogDescription className="mt-3 text-base text-[#5c5c5c]">
            Your app designed, built, secured and looked after for you. You run
            your business.
          </DialogDescription>
          <a
            href={PROMO_URL}
            target="_blank"
            rel="noopener"
            onClick={handleVisit}
            className="group mt-6 flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-[#fa5d19] text-lg font-bold text-[#260800] transition-colors hover:bg-[#ff7236] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#262626]"
          >
            Get my app handled
            <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
          </a>
          <p className="mt-3 text-sm text-[#5c5c5c]">
            From $800 a month. Cancel anytime.
          </p>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="mt-2 rounded px-3 py-2 text-sm text-[#5c5c5c] underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#262626]"
          >
            Not now
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
