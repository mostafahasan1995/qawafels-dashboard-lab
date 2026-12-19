import { useEffect, useState } from "react";

interface Countdown {
  hours: number;
  minutes: number;
  seconds: number;
}

/**
 * Returns countdown in hours, minutes, and seconds only.
 * If time is up, all values are 0.
 */
export function useCountdown(targetDateString: string): Countdown {
  const [timeLeft, setTimeLeft] = useState<Countdown>({
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    const parseDate = (str: string) => {
      const [datePart, timePart] = str.split(" ");
      const formatted = datePart.replace(/:/g, "-") + "T" + timePart;
      return new Date(formatted);
    };

    const targetDate = parseDate(targetDateString);

    const updateCountdown = () => {
      const now = new Date();
      const diff = targetDate.getTime() - now.getTime();

      if (diff <= 0) {
        setTimeLeft({ hours: 0, minutes: 0, seconds: 0 });
        return;
      }

      const totalSeconds = Math.floor(diff / 1000);
      const seconds = totalSeconds % 60;

      const totalMinutes = Math.floor(totalSeconds / 60);
      const minutes = totalMinutes % 60;

      const totalHours = Math.floor(totalMinutes / 60);
      const hours = totalHours; // total hours, can exceed 24 if needed

      setTimeLeft({ hours, minutes, seconds });
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);

    return () => clearInterval(interval);
  }, [targetDateString]);

  return timeLeft;
}
