"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { SITE } from "@/config/site";
import { ENTERED_KEY } from "@/lib/splash";
import { IconArrow } from "./icons";
import { GameDetails, StadiumBanner } from "./StadiumBanner";

const GATED = new Set(["/", "/superbowl", "/teams", "/road", "/fans"]);

export default function Splash() {
  const path = (usePathname() ?? "/").replace(/\/+$/, "") || "/";
  const [open, setOpen] = useState(true);
  const dialog = useRef<HTMLDialogElement>(null);
  const show = open && GATED.has(path);

  useEffect(() => {
    if (!show) return;
    if (document.documentElement.dataset.entered) {
      setOpen(false);
      return;
    }
    const modal = dialog.current!;
    modal.showModal();
    return () => modal.close();
  }, [show]);

  function enter() {
    try {
      localStorage.setItem(ENTERED_KEY, "1");
    } catch {}
    document.documentElement.dataset.entered = "1";
    setOpen(false);
  }

  if (!show) return null;
  return (
    <dialog
      ref={dialog}
      onCancel={enter}
      aria-label={`Welcome to ${SITE.name}`}
      className="welcome coast fixed inset-0 z-50 m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto bg-ink text-chalk [html[data-entered]_&]:hidden"
    >
      <div className="welcome-stage flex min-h-full flex-col justify-center pb-8 pt-4 text-center">
        <StadiumBanner welcome />
        <div className="welcome-info relative mt-5 flex animate-rise flex-col items-center px-4">
          <GameDetails />
          <div className="mt-5 font-display text-[clamp(52px,min(15vw,10svh),94px)] leading-[1.12] tracking-[0.005em]">
            <span className="sunset-type">$</span>{SITE.ticker}
          </div>
          <p className="mt-2 font-narrow text-sm font-bold uppercase tracking-[0.24em] text-surf sm:text-base">
            Exclusively on pump.fun
          </p>
          <button
            type="button"
            onClick={enter}
            className="sunset-button mt-7 inline-flex items-center gap-5 rounded-md px-8 py-4 font-narrow text-lg font-bold uppercase tracking-[0.12em] sm:text-xl"
          >
            Enter the stadium <IconArrow className="text-2xl" />
          </button>
          <p className="mt-5 text-xs text-chalk/60">Independent fan project · No NFL affiliation</p>
        </div>
      </div>
    </dialog>
  );
}
