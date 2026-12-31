import type { ReactNode } from "react";

import { css } from "../../../../styled-system/css";

import type { CalendarEntry } from "../lib/day-entries";

/** 캘린더 칸의 "끝"·"시" 표시. 건수를 넘기면 뒤에 붙인다. */
export function EntryKindTag({
  children,
  kind
}: {
  children?: ReactNode;
  kind: CalendarEntry["kind"];
}) {
  return (
    <span
      className={css({
        borderRadius: "4px",
        flexShrink: 0,
        fontSize: "11px",
        fontWeight: 700,
        lineHeight: "16px",
        px: "3px",
        whiteSpace: "nowrap"
      })}
      style={
        kind === "end"
          ? {
              background: "var(--colors-tag-red-bg)",
              color: "var(--colors-tag-red-text)"
            }
          : {
              background: "var(--colors-tag-blue-bg)",
              color: "var(--colors-tag-blue-text)"
            }
      }
    >
      {kind === "end" ? "끝" : "시"}
      {children ? <> {children}</> : null}
    </span>
  );
}
