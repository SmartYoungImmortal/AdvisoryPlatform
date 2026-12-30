import { useTranslations } from "next-intl";

import type { AvailabilityProfile } from "@/lib/availability/api";

const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;

/**
 * A week in a line: neighbouring days with the same hours run together —
 * "จ.–ศ. 09:00–17:00 · ส. 10:00–12:00" — so a schedule reads at a glance.
 */
export function useWeekLine(): (profile: AvailabilityProfile) => string {
  const t = useTranslations("schedule");
  return (profile) => {
    const hours = DAYS.map((_, index) =>
      profile.weeklyWindows
        .filter((window) => window.dayOfWeek === index + 1)
        .toSorted((a, b) => a.startTime.localeCompare(b.startTime))
        .map((window) => `${window.startTime.slice(0, 5)}–${window.endTime.slice(0, 5)}`)
        .join(", "),
    );
    const parts: string[] = [];
    let start = 0;
    while (start < DAYS.length) {
      let end = start;
      while (end + 1 < DAYS.length && hours[end + 1] === hours[start]) end += 1;
      if (hours[start]) {
        const days = start === end ? t(`short.${DAYS[start]}`) : `${t(`short.${DAYS[start]}`)}–${t(`short.${DAYS[end]}`)}`;
        parts.push(`${days} ${hours[start]}`);
      }
      start = end + 1;
    }
    return parts.length > 0 ? parts.join(" · ") : t("noWeeklyHours");
  };
}
