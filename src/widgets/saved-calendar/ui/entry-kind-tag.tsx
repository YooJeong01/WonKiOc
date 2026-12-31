import type { ReactNode } from "react";

import { css } from "../../../../styled-system/css";

import type { CalendarEntry } from "../lib/day-entries";

/** 캘린더 칸의 "끝"·"시" 표시. 건수를 넘기면 뒤에 붙이고, 마감된 공고는 회색으로 그린다. */
export function EntryKindTag({
  children,
  isClosed = false,
  kind
}: {
  children?: ReactNode;
  isClosed?: boolean;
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
        isClosed
          ? {
              background: "var(--colors-tag-gray-bg)",
              color: "var(--colors-text-faint)"
            }
          : kind === "end"
          ? {
              background: "var(--colors-tag-red-bg)",
              color: "var(--colors-tag-red-text)"
            }
          : {
              background: "var(--colors-tag-green-bg)",
              color: "var(--colors-tag-green-text)"
            }
      }
    >
      {kind === "end" ? "끝" : "시"}
      {children ? <> {children}</> : null}
    </span>
  );
}
