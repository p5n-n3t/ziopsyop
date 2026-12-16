"use client";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useState, useEffect, useCallback } from "react";
import { WelcomeSequence } from "@/components/fx/boot/WelcomeSequence";
import { BootContext } from "@/components/fx/BootContext";

const ZioBootSequence = dynamic(
  () => import("@/components/fx/boot/zio-boot-sequence").then((module) => module.ZioBootSequence),
  { ssr: false, loading: () => <div className="fixed inset-0 z-50 bg-background" aria-hidden="true" /> },
);

type Phase = "site" | "welcome" | "cinematic";

export function BootGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [phase, setPhase] = useState<Phase>("site");
  const [revealing, setRevealing] = useState(false);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (window.location.pathname !== "/" || motion.matches) return;
    const frame = window.requestAnimationFrame(() => setPhase("welcome"));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const handleComplete = useCallback(() => {
    setPhase("site");
    setRevealing(false);
  }, []);

  const handleHandoffStart = useCallback(() => {
    setRevealing(true);
  }, []);

  const watchIntro = useCallback(() => {
    setRevealing(false);
    setPhase("cinematic");
  }, []);

  const activePhase = pathname === "/" ? phase : "site";
  const siteVisible = activePhase === "site" || revealing;

  return (
    <BootContext.Provider value={{ booted: siteVisible, watchIntro }}>
      <div
        aria-hidden={!siteVisible}
        inert={!siteVisible}
        className={siteVisible ? undefined : "pointer-events-none select-none"}
      >
        {children}
      </div>
      {activePhase === "welcome" && (
        <WelcomeSequence onComplete={handleComplete} onWatchIntro={watchIntro} />
      )}
      {activePhase === "cinematic" && (
        <ZioBootSequence
          skipDelaySeconds={0}
          onHandoffStart={handleHandoffStart}
          onComplete={handleComplete}
        />
      )}
    </BootContext.Provider>
  );
}
