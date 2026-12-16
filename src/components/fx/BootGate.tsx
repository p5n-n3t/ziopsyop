"use client";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useState, useCallback } from "react";
import { WelcomeSequence } from "@/components/fx/boot/WelcomeSequence";
import { BootContext } from "@/components/fx/BootContext";

const ZioBootSequence = dynamic(
  () => import("@/components/fx/boot/zio-boot-sequence").then((module) => module.ZioBootSequence),
  { ssr: false, loading: () => <div className="fixed inset-0 z-50 bg-background" aria-hidden="true" /> },
);

type Phase = "site" | "welcome" | "cinematic";

export function BootGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  // Render the cover in the initial HTML, before the homepage can paint.
  // The root layout persists, so returning home through a link won't replay it.
  const [phase, setPhase] = useState<Phase>(() => pathname === "/" ? "welcome" : "site");
  const [revealing, setRevealing] = useState(false);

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
      {activePhase === "welcome" && (
        <WelcomeSequence onComplete={handleComplete} onWatchIntro={watchIntro} />
      )}
      <div
        inert={activePhase === "cinematic" && !revealing}
      >
        {children}
      </div>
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
