import type { Period } from "../types";
import { formatRangeLabel, getPeriodRange } from "../utils/period";

interface Props {
  period: Period;
  onChange: (period: Period) => void;
}

export function PeriodToggle({ period, onChange }: Props) {
  const range = getPeriodRange(period);
  return (
    <>
      <div className="period-toggle">
        <button className={period === "weekly" ? "active" : ""} onClick={() => onChange("weekly")}>
          Weekly
        </button>
        <button className={period === "monthly" ? "active" : ""} onClick={() => onChange("monthly")}>
          Monthly
        </button>
      </div>
      <div className="period-label mono">{formatRangeLabel(period, range)}</div>
    </>
  );
}
