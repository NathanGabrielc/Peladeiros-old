import { useMemo } from "react";

import { formatTime } from "@/utils/format-time";

export function useTimer(totalSeconds: number, maxSeconds = 600) {
  return useMemo(
    () => ({
      formatted: formatTime(totalSeconds),
      progress: Math.min(totalSeconds / Math.max(maxSeconds, 1), 1),
    }),
    [maxSeconds, totalSeconds],
  );
}
