"use client";

import {
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  DAY_BUDGETS,
  DAY_KIND_LABELS,
  allocateDay,
  formatMinutes,
  itemsOnDate,
  type PlannerItem
} from "@/entities/planner-item";
import { AddItemForm, ItemRow } from "@/features/manage-planner-item";
import { Card } from "@/shared/ui/card";
import { Tag } from "@/shared/ui/tag";
import { css } from "../../../../styled-system/css";

import { LoadBar } from "./load-bar";

const muted = css({ color: "textMuted", textStyle: "sm" });

export function DayPanel({
  dateKey,
  items
}: {
  dateKey: string;
  items: PlannerItem[];
}) {
  const allocation = allocateDay(items, dateKey);
  const dayItems = itemsOnDate(items, dateKey);
  const budgets = DAY_BUDGETS[allocation.kind];

  return (
    <div className={css({ display: "grid", gap: 4 })}>
      <Card className={css({ display: "grid", gap: 3, p: 4 })}>
        <div className={css({ alignItems: "center", display: "flex", gap: 2 })}>
          <Tag variant={allocation.kind === "free" ? "green" : allocation.kind === "work" ? "blue" : "yellow"}>
            {DAY_KIND_LABELS[allocation.kind]}
          </Tag>
          <span className={muted}>
            배정 {formatMinutes(allocation.planned)} / 가용 {formatMinutes(allocation.capacity)}
            {allocation.over ? " · 초과" : ""}
          </span>
        </div>
        <LoadBar
          label="하루 시간 배정"
          max={allocation.capacity}
          value={allocation.planned}
        />
        <ul className={css({ display: "grid", gap: 2 })}>
          {CATEGORY_ORDER.map((category) => {
            const budget = budgets[category] ?? 0;
            const planned = allocation.byCategory[category];
            if (budget === 0 && planned === 0) return null;
            return (
              <li
                className={css({
                  alignItems: "center",
                  display: "grid",
                  gap: 3,
                  gridTemplateColumns: "minmax(110px, 160px) 1fr minmax(110px, auto)"
                })}
                key={category}
              >
                <span className={muted}>{CATEGORY_LABELS[category]}</span>
                <LoadBar
                  label={`${CATEGORY_LABELS[category]} 배정`}
                  max={budget}
                  value={planned}
                />
                <span className={muted}>
                  {formatMinutes(planned)} / {formatMinutes(budget)}
                </span>
              </li>
            );
          })}
          {allocation.uncategorized > 0 ? (
            <li className={muted}>
              분류 없음 {formatMinutes(allocation.uncategorized)}
            </li>
          ) : null}
        </ul>
        {allocation.unscheduledCount > 0 ? (
          <p className={muted}>
            시간을 정하지 않은 할 일 {allocation.unscheduledCount}개
          </p>
        ) : null}
        <p className={css({ color: "textFaint", textStyle: "xs" })}>
          가용 시간 기준은 프로젝트 문서 「취준_주간계획」의 하루 구성입니다.
        </p>
      </Card>

      <Card className={css({ p: 4 })}>
        <AddItemForm defaultDate={dateKey} />
        {dayItems.length > 0 ? (
          <ul className={css({ mt: 3 })}>
            {dayItems.map((item) => (
              <ItemRow item={item} key={item.id} />
            ))}
          </ul>
        ) : (
          <p className={css({ color: "textMuted", mt: 3, textStyle: "sm" })}>
            이 날짜에 잡힌 항목이 없습니다.
          </p>
        )}
      </Card>
    </div>
  );
}
