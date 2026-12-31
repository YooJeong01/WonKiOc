import { Bookmark } from "lucide-react";

import { css } from "../../../../styled-system/css";

import { formatDay } from "../lib/calendar-days";
import { getShortName, type CalendarEntry } from "../lib/day-entries";
import { EntryKindTag } from "./entry-kind-tag";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];
const MAX_ENTRIES_PER_DAY = 4;

type MonthGridProps = {
  days: string[];
  entriesByDay: Map<string, CalendarEntry[]>;
  month: string;
  onSelect: (day: string, postingId: string | null) => void;
  selectedDay: string;
  today: string;
};

export function MonthGrid({
  days,
  entriesByDay,
  month,
  onSelect,
  selectedDay,
  today
}: MonthGridProps) {
  return (
    <div
      className={css({
        display: "grid",
        gridTemplateColumns: "repeat(7, minmax(0, 1fr))"
      })}
    >
      {WEEKDAYS.map((weekday, index) => (
        <div
          className={css({
            borderColor: "border",
            borderTopWidth: "1px",
            color: "textMuted",
            fontWeight: 600,
            py: 2,
            textAlign: "center",
            textStyle: "xs"
          })}
          key={weekday}
          style={index === 0 ? { color: "var(--colors-tag-red-text)" } : undefined}
        >
          {weekday}
        </div>
      ))}
      {days.map((day) => (
        <DayCell
          day={day}
          entries={entriesByDay.get(day) ?? []}
          isOutside={!day.startsWith(month)}
          isSelected={day === selectedDay}
          isToday={day === today}
          key={day}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}

type DayCellProps = {
  day: string;
  entries: CalendarEntry[];
  isOutside: boolean;
  isSelected: boolean;
  isToday: boolean;
  onSelect: MonthGridProps["onSelect"];
};

function DayCell({
  day,
  entries,
  isOutside,
  isSelected,
  isToday,
  onSelect
}: DayCellProps) {
  const endCount = entries.filter((entry) => entry.kind === "end").length;
  const startCount = entries.length - endCount;
  const hiddenCount = entries.length - MAX_ENTRIES_PER_DAY;

  return (
    <div
      className={css({
        borderColor: "border",
        borderTopWidth: "1px",
        minH: { base: "72px", md: "150px" },
        minW: 0,
        p: 1,
        position: "relative",
        "&:not(:nth-child(7n + 1))": { borderLeftWidth: "1px" }
      })}
      style={{
        boxShadow: isSelected
          ? "inset 0 0 0 2px var(--colors-highlight)"
          : undefined
      }}
    >
      {/* 칸 전체를 누를 수 있게 날짜 버튼을 칸 크기로 깐다. */}
      <button
        aria-label={`${formatDay(day)}, 마감 ${endCount}건, 시작 ${startCount}건`}
        aria-pressed={isSelected}
        className={css({
          bg: "transparent",
          cursor: "pointer",
          inset: 0,
          position: "absolute",
          _focusVisible: {
            outline: "2px solid",
            outlineColor: "link",
            outlineOffset: "-2px"
          }
        })}
        onClick={() => onSelect(day, null)}
        type="button"
      />
      <div
        aria-hidden="true"
        className={css({
          alignItems: "center",
          borderRadius: "pill",
          display: "flex",
          fontSize: "12px",
          fontWeight: 600,
          h: 6,
          justifyContent: "center",
          mb: 1,
          minW: 6,
          mx: "auto",
          pointerEvents: "none",
          position: "relative",
          w: "fit-content"
        })}
        style={{
          background: isToday ? "var(--colors-primary)" : undefined,
          color: isToday
            ? "var(--colors-primary-text)"
            : isOutside
              ? "var(--colors-text-faint)"
              : undefined
        }}
      >
        {Number(day.slice(8))}
      </div>

      {/* 휴대폰 폭에서는 이름이 들어가지 않아 건수만 보여준다. */}
      <div
        aria-hidden="true"
        className={css({
          display: { base: "grid", md: "none" },
          gap: 1,
          justifyItems: "center",
          pointerEvents: "none",
          position: "relative"
        })}
      >
        {endCount > 0 ? (
          <EntryKindTag
            isClosed={entries.every(
              (entry) => entry.kind !== "end" || entry.isClosed
            )}
            kind="end"
          >
            {endCount}
          </EntryKindTag>
        ) : null}
        {startCount > 0 ? (
          <EntryKindTag
            isClosed={entries.every(
              (entry) => entry.kind !== "start" || entry.isClosed
            )}
            kind="start"
          >
            {startCount}
          </EntryKindTag>
        ) : null}
      </div>

      <ul
        className={css({
          display: { base: "none", md: "grid" },
          listStyle: "none",
          m: 0,
          p: 0,
          pointerEvents: "none",
          position: "relative"
        })}
        style={{ opacity: isOutside ? 0.55 : 1 }}
      >
        {entries.slice(0, MAX_ENTRIES_PER_DAY).map((entry) => (
          <li className={css({ minW: 0 })} key={`${entry.kind}-${entry.posting.id}`}>
            <EntryButton
              entry={entry}
              onClick={() => onSelect(day, entry.posting.id)}
            />
          </li>
        ))}
        {hiddenCount > 0 ? (
          <li
            aria-hidden="true"
            className={css({
              color: "textMuted",
              fontSize: "12px",
              fontWeight: 600,
              lineHeight: "22px",
              px: 1
            })}
          >
            +{hiddenCount}개
          </li>
        ) : null}
      </ul>
    </div>
  );
}

function EntryButton({
  entry,
  onClick
}: {
  entry: CalendarEntry;
  onClick: () => void;
}) {
  const name = getShortName(entry.posting);

  return (
    <button
      aria-label={`${entry.kind === "end" ? "마감" : "시작"} ${name}${entry.isClosed ? ", 마감됨" : ""}${entry.saved ? ", 북마크함" : ""}`}
      className={css({
        alignItems: "center",
        bg: "transparent",
        borderRadius: "4px",
        color: "text",
        cursor: "pointer",
        display: "flex",
        fontSize: "12px",
        gap: 1,
        h: "22px",
        pointerEvents: "auto",
        px: 1,
        textAlign: "left",
        w: "full",
        _hover: { bg: "surface" },
        _focusVisible: { outline: "2px solid", outlineColor: "link" }
      })}
      onClick={onClick}
      style={{
        color: entry.isClosed ? "var(--colors-text-faint)" : undefined,
        fontWeight: entry.saved ? 700 : 400
      }}
      title={`${name} · ${entry.posting.role}`}
      type="button"
    >
      <EntryKindTag isClosed={entry.isClosed} kind={entry.kind} />
      <span
        className={css({
          flex: 1,
          minW: 0,
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap"
        })}
      >
        {name}
      </span>
      <Bookmark
        aria-hidden="true"
        className={css({ flexShrink: 0, h: "14px", w: "14px" })}
        fill={entry.saved ? "currentColor" : "none"}
        strokeWidth={2}
        style={{
          color: !entry.saved
            ? "var(--colors-border-strong)"
            : entry.isClosed
              ? "var(--colors-text-faint)"
              : "var(--colors-highlight)"
        }}
      />
    </button>
  );
}
