"use client";

import { addDays, addMonths, format } from "date-fns";
import { ko } from "date-fns/locale/ko";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";

import {
  monthGridKeys,
  parseDateKey,
  toDateKey,
  toMonthKey,
  undatedItems,
  weekDateKeys,
  type PlannerItem
} from "@/entities/planner-item";
import { AddItemForm, ImportPlanButton, ItemRow } from "@/features/manage-planner-item";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { css } from "../../../../styled-system/css";

import { DayPanel } from "./day-panel";
import { MonthView } from "./month-view";
import { WeekView } from "./week-view";

type View = "day" | "week" | "month" | "todo";

const VIEW_LABELS: Record<View, string> = {
  day: "일간",
  week: "주간",
  month: "월간",
  todo: "할 일 전체"
};

export function PlannerView({ items }: { items: PlannerItem[] }) {
  const [view, setView] = useState<View>("day");
  // 서버(UTC)와 브라우저 시간대가 달라 hydration 불일치가 나지 않도록 마운트 후에 오늘 날짜를 정한다.
  const [anchorKey, setAnchorKey] = useState<string | null>(null);
  const [todayKey, setTodayKey] = useState<string | null>(null);

  useEffect(() => {
    const today = toDateKey(new Date());
    setTodayKey(today);
    setAnchorKey(today);
  }, []);

  if (!anchorKey || !todayKey) {
    return (
      <p className={css({ color: "textMuted", textStyle: "sm" })}>불러오는 중…</p>
    );
  }

  const anchor = parseDateKey(anchorKey);

  function move(direction: -1 | 1) {
    if (view === "week") setAnchorKey(toDateKey(addDays(anchor, 7 * direction)));
    else if (view === "month") setAnchorKey(toDateKey(addMonths(anchor, direction)));
    else setAnchorKey(toDateKey(addDays(anchor, direction)));
  }

  function selectDate(key: string) {
    setAnchorKey(key);
    setView("day");
  }

  const title =
    view === "month"
      ? format(anchor, "yyyy년 M월", { locale: ko })
      : view === "week"
        ? `${format(parseDateKey(weekDateKeys(anchor)[0]), "M월 d일", { locale: ko })} 주`
        : format(anchor, "yyyy년 M월 d일 (E)", { locale: ko });

  const undated = undatedItems(items);

  return (
    <div className={css({ display: "grid", gap: 4 })}>
      <div
        className={css({
          alignItems: "center",
          display: "flex",
          flexWrap: "wrap",
          gap: 2,
          justifyContent: "space-between"
        })}
      >
        <div className={css({ display: "flex", gap: 1 })} role="tablist" aria-label="플래너 보기">
          {(Object.keys(VIEW_LABELS) as View[]).map((v) => (
            <Button
              aria-selected={view === v}
              key={v}
              onClick={() => setView(v)}
              role="tab"
              size="sm"
              type="button"
              variant={view === v ? "default" : "outline"}
            >
              {VIEW_LABELS[v]}
            </Button>
          ))}
        </div>
        {view !== "todo" ? (
          <div className={css({ alignItems: "center", display: "flex", gap: 1 })}>
            <Button aria-label="이전" onClick={() => move(-1)} size="icon" type="button" variant="ghost">
              <ChevronLeft aria-hidden="true" className={css({ h: 4, w: 4 })} />
            </Button>
            <strong className={css({ minW: "150px", textAlign: "center", textStyle: "sm" })}>
              {title}
            </strong>
            <Button aria-label="다음" onClick={() => move(1)} size="icon" type="button" variant="ghost">
              <ChevronRight aria-hidden="true" className={css({ h: 4, w: 4 })} />
            </Button>
            <Button onClick={() => setAnchorKey(todayKey)} size="sm" type="button" variant="outline">
              오늘
            </Button>
          </div>
        ) : null}
        <ImportPlanButton />
      </div>

      {view === "day" ? <DayPanel dateKey={anchorKey} items={items} /> : null}
      {view === "week" ? (
        <WeekView
          dateKeys={weekDateKeys(anchor)}
          items={items}
          onSelectDate={selectDate}
          todayKey={todayKey}
        />
      ) : null}
      {view === "month" ? (
        <MonthView
          gridKeys={monthGridKeys(anchor)}
          items={items}
          monthKey={toMonthKey(anchor)}
          onSelectDate={selectDate}
          todayKey={todayKey}
        />
      ) : null}
      {view === "todo" ? (
        <div className={css({ display: "grid", gap: 4 })}>
          <Card className={css({ p: 4 })}>
            <AddItemForm />
          </Card>
          <Card className={css({ p: 4 })}>
            <h2 className={css({ fontWeight: 700, textStyle: "md" })}>날짜 미정</h2>
            {undated.length > 0 ? (
              <ul className={css({ mt: 2 })}>
                {undated.map((item) => (
                  <ItemRow item={item} key={item.id} />
                ))}
              </ul>
            ) : (
              <p className={css({ color: "textMuted", mt: 2, textStyle: "sm" })}>
                날짜 미정인 할 일이 없습니다.
              </p>
            )}
          </Card>
          <Card className={css({ p: 4 })}>
            <h2 className={css({ fontWeight: 700, textStyle: "md" })}>날짜·월이 있는 항목</h2>
            <ul className={css({ mt: 2 })}>
              {items
                .filter((i) => i.startDate || i.dueMonth)
                .map((item) => (
                  <ItemRow item={item} key={item.id} />
                ))}
            </ul>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
