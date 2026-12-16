"use client";

import { useEffect } from "react";
import { AsciiEye } from "./ascii-eye";
import styles from "./welcome.module.css";

const WELCOME_MS = 3000;

export function WelcomeSequence({
  onComplete,
  onWatchIntro,
}: {
  onComplete: () => void;
  onWatchIntro: () => void;
}) {
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finishOnReduce = () => {
      if (motion.matches) onComplete();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onComplete();
    };
    const timer = window.setTimeout(onComplete, WELCOME_MS);
    const originalOverflow = document.body.style.overflowY;
    document.body.style.overflowY = "hidden";
    motion.addEventListener("change", finishOnReduce);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(timer);
      motion.removeEventListener("change", finishOnReduce);
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflowY = originalOverflow;
    };
  }, [onComplete]);

  return (
    <div role="dialog" aria-modal="true" aria-label="ZIOPSYOP opening" className={styles.welcome}>
      <div className={styles.field} aria-hidden="true">
        <span className={styles.trace}>{"+──────┐  ░▒░   / /    ·····      +  ╎\n   01  └───┐    ░░   ─────        ·  ╎"}</span>
        <span className={styles.trace}>{"╎  +     ┌─────  ░▒░  / / /   ────+\n╎    ··  └──  0x03    ····    ──┐"}</span>
        <span className={styles.trace}>{"\u00b7   ░▒░    /    ╎    +-+-+-+\n└─────  ···  ┌───╎     ▒░  +"}</span>
        <span className={styles.trace}>{"╎  ┌───┐     ·     +──+   / /\n+──┘   └──  / /    ░░▒   ···"}</span>
      </div>
      <div aria-hidden="true" className={styles.mark}>
        <div className={styles.eye}><AsciiEye aperture={1} cols={44} rows={19} fontSize="clamp(8px, 2.55vw, 15px)" /></div>
        <span className={styles.eyelid} />
        <div className={styles.letters}><span>Z</span><span>I</span><span>O</span></div>
      </div>
      <button type="button" className={styles.watch} onClick={onWatchIntro}>
        Watch intro
      </button>
    </div>
  );
}
