import { useEffect, useState, useMemo } from "react";

interface TimerCounterProps {
  // Pre-market timer
  timerEndMs?: number | null;
  timerRemaining?: string | null;
  
  // Market timer
  closeAtMs?: number | null;
  endTimeMs?: number | null;
  
  // Phase detection
  reserveTriggered?: boolean;
  marketEntryPrice?: number | null;
  
  /** When true, render header label: مزادX when in closing phase, else العداد */
  includeHeader?: boolean;
  /** Default header when not in مزاد (closing) phase */
  headerLabel?: string;
}

const getTimerDisplay = (timeStr: string, inMarket: boolean) => {
  if (!timeStr) return { 
    phase: 0, 
    phaseSeconds: 0, 
    phaseLabel: "", 
    bgColor: "", 
    textColor: "" 
  };
  
  const [minutes, seconds] = timeStr.split(":").map(Number);
  const totalSeconds = (minutes * 60) + seconds;
  
  if (inMarket) {
    // مزاد (closing) phase for yearly auctions:
    // Total duration is 45 seconds from closeAtMs.
    // Phase mapping (based on remaining seconds):
    // - remainingSec > 30       => مزاد1
    // - 15 < remainingSec <= 30 => مزاد2
    // - 0 <= remainingSec <= 15 => مزاد3
    if (totalSeconds <= 0) {
      return {
        phase: 0,
        phaseSeconds: 0,
        phaseLabel: "",
        bgColor: "bg-transparent",
        textColor: "text-[#442518]",
      };
    }
    // مزاد3: last 15 seconds
    if (totalSeconds <= 15) {
      return { 
        phase: 3, 
        phaseSeconds: totalSeconds, 
        phaseLabel: "مزاد3", 
        bgColor: "bg-red-500 animate-pulse", 
        textColor: "text-white" 
      };
    }
    // مزاد2: between 16 and 30 seconds remaining
    else if (totalSeconds <= 30) {
      return { 
        phase: 2, 
        phaseSeconds: totalSeconds - 15, 
        phaseLabel: "مزاد2", 
        bgColor: "bg-amber-400 animate-pulse", 
        textColor: "text-amber-900" 
      };
    }
    // مزاد1: between 31 and 45 seconds remaining
    else if (totalSeconds <= 45) {
      return { 
        phase: 1, 
        phaseSeconds: totalSeconds - 30, 
        phaseLabel: "مزاد1", 
        bgColor: "bg-amber-400 animate-pulse", 
        textColor: "text-amber-900" 
      };
    }
    // More than 45 seconds (unexpected) - show regular timer without مزاد label
    return { 
      phase: 0, 
      phaseSeconds: totalSeconds, 
      phaseLabel: "", 
      bgColor: "bg-transparent", 
      textColor: "text-[#442518]" 
    };
  } else {
    // Pre-market phase: No مزاد labels, use color based on time
    // Red: <= 30 seconds (00:30 and below)
    if (totalSeconds <= 30) {
      return { 
        phase: 3, 
        phaseSeconds: totalSeconds, 
        phaseLabel: "", 
        bgColor: "bg-red-500 animate-pulse", 
        textColor: "text-white" 
      };
    }
    // Yellow: 31-119 seconds (00:31 to 01:59)
    else if (totalSeconds < 120) {
      return { 
        phase: 2, 
        phaseSeconds: totalSeconds, 
        phaseLabel: "", 
        bgColor: "bg-amber-400 animate-pulse", 
        textColor: "text-amber-900" 
      };
    }
    // Green: >= 120 seconds (02:00 and above)
    else {
      return { 
        phase: 1, 
        phaseSeconds: totalSeconds, 
        phaseLabel: "", 
        bgColor: "bg-success-500", 
        textColor: "text-white" 
      };
    }
  }
};

export default function TimerCounter({
  timerEndMs,
  timerRemaining,
  closeAtMs,
  endTimeMs,
  reserveTriggered,
  marketEntryPrice,
  includeHeader = false,
  headerLabel = "العداد",
}: TimerCounterProps) {
  const [timeRemaining, setTimeRemaining] = useState<string>("");

  const isInMarketPhase = useMemo(() => {
    // Consider we are in market phase if reserve has been triggered
    // or if we have any close/end time for the auction.
    return (
      !!reserveTriggered ||
      marketEntryPrice != null ||
      closeAtMs != null ||
      endTimeMs != null
    );
  }, [reserveTriggered, marketEntryPrice, closeAtMs, endTimeMs]);

  useEffect(() => {
    const isInMarket =
      !!reserveTriggered ||
      marketEntryPrice != null ||
      closeAtMs != null ||
      endTimeMs != null;

    if (isInMarket) {
      // Closing timer: Use closeAtMs or endTimeMs
      const targetMs = closeAtMs || endTimeMs;
      if (targetMs) {
        const tick = () => {
          const now = Date.now();
          const diff = Math.max(0, targetMs - now);
          const minutes = Math.floor(diff / 60000);
          const seconds = Math.floor((diff % 60000) / 1000);
          setTimeRemaining(`${minutes}:${seconds.toString().padStart(2, "0")}`);
        };
        tick();
        const timer = setInterval(tick, 1000);
        return () => clearInterval(timer);
      }
      setTimeRemaining("");
      return;
    }

    // Pre-market timer: Use timerEndMs or timerRemaining
    if (timerEndMs) {
      const tick = () => {
        const now = Date.now();
        const diff = Math.max(0, timerEndMs - now);
        const minutes = Math.floor(diff / 60000);
        const seconds = Math.floor((diff % 60000) / 1000);
        setTimeRemaining(`${minutes}:${seconds.toString().padStart(2, "0")}`);
      };
      tick();
      const timer = setInterval(tick, 1000);
      return () => clearInterval(timer);
    }

    if (timerRemaining) {
      setTimeRemaining(timerRemaining);
      return;
    }

    setTimeRemaining("");
  }, [closeAtMs, endTimeMs, timerRemaining, timerEndMs, reserveTriggered, marketEntryPrice]);

  const { phase, phaseSeconds, phaseLabel, bgColor, textColor } = useMemo(() => {
    return getTimerDisplay(timeRemaining, isInMarketPhase);
  }, [timeRemaining, isInMarketPhase]);

  if (!timeRemaining) {
    return (
      <div className="w-full flex flex-col items-center justify-center">
        {includeHeader && (
          <div className="text-xs text-amber-800 mb-1 text-center">
            {headerLabel}
          </div>
        )}
        <div className="md:w-32 rounded-lg px-3 mx-auto text-center bg-transparent">
          <div className="text-xl font-extrabold font-mono text-[#bf0000]">
            --:--
          </div>
        </div>
      </div>
    );
  }

  const displayHeader = includeHeader
    ? (isInMarketPhase && phaseLabel ? phaseLabel : headerLabel)
    : null;

  // مزاد phase: match design - light orange-brown container, white label, red timer
  const isHarajPhase = isInMarketPhase && phaseLabel;
  const harajContainerClass =
    "w-full max-w-[8rem] rounded-2xl px-4 py-3 text-center bg-[#e8d4b8] border border-amber-200/50";

  return (
    <div className="w-full flex flex-col items-center justify-center">
      {displayHeader && !isHarajPhase && (
        <div className="text-xs font-bold mb-1 text-center text-amber-800">
          {displayHeader}
        </div>
      )}
      <div
        className={
          isHarajPhase
            ? harajContainerClass
            : `w-full max-w-[8rem] rounded-lg px-3 py-2 text-center transition-all ${bgColor || "bg-transparent"}`
        }
      >
        {isHarajPhase ? (
          <>
            <div className="text-sm font-semibold text-white mb-1">
              {phaseLabel}
            </div>
            <div className="text-2xl font-extrabold font-mono text-center text-[#dc2626]">
              {isInMarketPhase && phase > 0
                ? `00:${String(phaseSeconds).padStart(2, "0")}`
                : timeRemaining}
            </div>
          </>
        ) : (
          <>
            {!includeHeader && isInMarketPhase && phaseLabel && (
              <div
                className={`text-xs font-bold mb-0.5 mx-auto text-center ${textColor}`}
              >
                {phaseLabel}
              </div>
            )}
            <div
              className={`text-2xl font-extrabold font-mono mx-auto text-center text-[#bf0000] ${textColor || "text-[#442518]"}`}
            >
              {isInMarketPhase && phase > 0
                ? `00:${String(phaseSeconds).padStart(2, "0")}`
                : timeRemaining}
            </div>
          </>
        )}
      </div>
    </div>
  );
}






