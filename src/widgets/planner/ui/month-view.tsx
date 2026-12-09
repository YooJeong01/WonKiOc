"use client";

import { getDate } from "date-fns";

import {
  allocateDay,
  coversDate,
  monthItems,
  parseDateKey,
  type PlannerItem
} from "@/entities/planner-item";
import { ItemRow } from "@/features/manage-planner-item";
import { cn } from "@/shared/lib/utils";
import { Card } from "@/shared/ui/card";
import { css } from "../../../../styled-system/css";

import { LoadBar } from "./load-bar";

const WEEKDAYS = ["월", "화", "수", "목", "금", "토", "일"];

const todayRing = css({ borderColor: "link", borderWidth: "2px" });
const outsideMonth = css({ opacity: 0.45 });

export function MonthView({
  gridKeys,
  items,
  monthKey,
  onSelectDate,
  todayKey
}: {
  gridKeys: string[];
  items: PlannerItem[];
  monthKey: string;
  onSelectDate: (dateKey: string) => void;
  todayKey: string;
}) {
  const goals = monthItems(items, monthKey);

  return (
    <div className={css({ display: "grid", gap: 4 })}>
      <div
        className={css({
          display: "grid",
          gap: 1,
          gridTemplateColumns: "repeat(7, minmax(0, 1fr))"
        })}
      >
        {WEEKDAYS.map((label) => (
          <div
            className={css({ color: "textMuted", textAlign: "center", textStyle: "xs" })}
            key={label}
          >
            {label}
          </div>
        ))}
        {gridKeys.map((key) => {
          const allocation = allocateDay(items, key);
          const count = items.filter(
            (item) => item.kind === "todo" && coversDate(item, key)
          ).length;
          const inMonth = key.startsWith(monthKey);
          return (
            <button
              aria-label={`${key} 열기`}
              className={cn(
                css({
                  bg: "bgElevated",
                  borderColor: "border",
                  borderRadius: "card",
                  borderWidth: "1px",
                  cursor: "pointer",
                  display: "grid",
                  gap: 1,
                  minH: "76px",
                  p: 2,
                  textAlign: "left",
                  alignContent: "start"
                }),
                key === todayKey ? todayRing : undefined,
                inMonth ? undefined : outsideMonth
              )}
              key={key}
              onClick={() => onSelectDate(key)}
              type="button"
            >
              <span className={css({ fontWeight: 600, textStyle: "sm" })}>
                {getDate(parseDateKey(key))}
              </span>
              <LoadBar
                label={`${key} 시간 배정`}
                max={allocation.capacity}
                value={allocation.planned}
              />
              <span className={css({ color: "textMuted", textStyle: "xs" })}>
                {count > 0 ? `할 일 ${count}` : ""}
              </span>
            </button>
          );
        })}
      </div>

      <Card className={css({ p: 4 })}>
        <h2 className={css({ fontWeight: 700, textStyle: "md" })}>
          이달의 목표 ({monthKey})
        </h2>
        {goals.length > 0 ? (
          <ul className={css({ mt: 2 })}>
            {goals.map((item) => (
              <ItemRow item={item} key={item.id} />
            ))}
          </ul>
        ) : (
          <p className={css({ color: "textMuted", mt: 2, textStyle: "sm" })}>
            월 단위 목표가 없습니다.
          </p>
        )}
      </Card>
    </div>
  );
}
