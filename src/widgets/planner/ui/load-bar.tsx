import { cn } from "@/shared/lib/utils";
import { css } from "../../../../styled-system/css";

const track = css({
  bg: "surface",
  borderRadius: "pill",
  h: 2,
  overflow: "hidden",
  w: "full"
});
const fillOk = css({ bg: "link", borderRadius: "pill", h: "full" });
const fillOver = css({ bg: "dangerText", borderRadius: "pill", h: "full" });

type LoadBarProps = {
  value: number;
  max: number;
  label: string;
};

/** value/max 막대. max 가 0이면 value>0 일 때 가득 찬 초과 표시. */
export function LoadBar({ label, max, value }: LoadBarProps) {
  const over = value > max;
  const pct = max === 0 ? (value > 0 ? 100 : 0) : Math.min(100, (value / max) * 100);

  return (
    <div
      aria-label={label}
      aria-valuemax={max}
      aria-valuemin={0}
      aria-valuenow={value}
      className={cn(track)}
      role="progressbar"
    >
      <div className={over ? fillOver : fillOk} style={{ width: `${pct}%` }} />
    </div>
  );
}
