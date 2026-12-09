"use client";

import {
  DAY_KIND_LABELS,
  allocateDay,
  formatMinutes,
  itemsOnDate,
  parseDateKey,
  type PlannerItem
} from "@/entities/planner-item";
import { cn } from "@/shared/lib/utils";
import { Card } from "@/shared/ui/card";
import { Tag } from "@/shared/ui/tag";
import { css } from "../../../../styled-system/css";
import { format } from "date-fns";
import { ko } from "date-fns/locale/ko";

import { LoadBar } from "./load-bar";

const todayRing = css({ borderColor: "link", borderWidth: "2px" });

export function WeekView({
  dateKeys,
  items,
  onSelectDate,
  todayKey
}: {
  dateKeys: string[];
  items: PlannerItem[];
  onSelectDate: (dateKey: string) => void;
  todayKey: string;
}) {
  return (
    <div
      className={css({
        display: "grid",
        gap: 3,
        gridTemplateColumns: { base: "1fr", md: "repeat(7, minmax(0, 1fr))" }
      })}
    >
      {dateKeys.map((key) => {
        const allocation = allocateDay(items, key);
        const dayItems = itemsOnDate(items, key);
        return (
          <Card
            className={cn(
              css({ display: "grid", gap: 2, p: 3, alignContent: "start" }),
              key === todayKey ? todayRing : undefined
            )}
            key={key}
          >
            <button
              className={css({
                background: "none",
                cursor: "pointer",
                fontWeight: 700,
                textAlign: "left",
                textStyle: "sm"
              })}
              onClick={() => onSelectDate(key)}
              type="button"
            >
              {format(parseDateKey(key), "M/d (E)", { locale: ko })}
            </button>
            <Tag variant={allocation.kind === "free" ? "green" : allocation.kind === "work" ? "blue" : "yellow"}>
              {DAY_KIND_LABELS[allocation.kind]}
            </Tag>
            <LoadBar
              label={`${key} 시간 배정`}
              max={allocation.capacity}
              value={allocation.planned}
            />
            <span className={css({ color: "textMuted", textStyle: "xs" })}>
              {formatMinutes(allocation.planned)} / {formatMinutes(allocation.capacity)}
            </span>
            <ul className={css({ display: "grid", gap: 1 })}>
              {dayItems.map((item) => (
                <li
                  className={css({ color: "textMuted", textStyle: "xs" })}
                  key={item.id}
                >
                  {item.done ? "✓ " : ""}
                  {item.title}
                </li>
              ))}
            </ul>
          </Card>
        );
      })}
    </div>
  );
}
