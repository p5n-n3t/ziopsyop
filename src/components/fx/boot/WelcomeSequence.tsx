"use client";

import { useEffect, useRef } from "react";
import { AsciiEye } from "./ascii-eye";
import styles from "./welcome.module.css";

export function WelcomeSequence({
  onComplete,
  onWatchIntro,
}: {
  onComplete: () => void;
  onWatchIntro: () => void;
}) {
  const eye = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    // CSS starts on first paint. Hydration may arrive after the third blink.
    const blink = eye.current?.getAnimations()[0];
    if (motion.matches || !blink || blink.playState === "finished") {
      onComplete();
      return;
    }
    const finishOnReduce = () => {
      if (motion.matches) onComplete();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onComplete();
    };
    blink.addEventListener("finish", onComplete);
    blink.addEventListener("cancel", onComplete);
    const originalOverflow = document.body.style.overflowY;
    document.body.style.overflowY = "hidden";
    motion.addEventListener("change", finishOnReduce);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      blink.removeEventListener("finish", onComplete);
      blink.removeEventListener("cancel", onComplete);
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
        <div ref={eye} className={styles.eye}><AsciiEye aperture={1} cols={44} rows={19} fontSize="clamp(8px, 2.55vw, 15px)" /></div>
        <span className={styles.eyelid} />
        <div className={styles.letters}><span>Z</span><span>I</span><span>O</span></div>
      </div>
      <button type="button" className={styles.watch} onClick={onWatchIntro}>
        Watch intro
      </button>
    </div>
  );
}
