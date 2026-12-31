"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";

import type { CalendarPosting } from "@/entities/job-posting";
import type { SavedPostingWithDetail } from "@/entities/saved-posting";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { css } from "../../../../styled-system/css";

import { getMonthGrid, shiftMonth } from "../lib/calendar-days";
import { groupEntriesByDay } from "../lib/day-entries";
import { DayPanel } from "./day-panel";
import { MonthGrid } from "./month-grid";

type CalendarViewProps = {
  month: string;
  postings: CalendarPosting[];
  savedPostings: SavedPostingWithDetail[];
  today: string;
};

type Selection = { day: string; postingId: string | null };

export function CalendarView({
  month,
  postings,
  savedPostings,
  today
}: CalendarViewProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [savedOnly, setSavedOnly] = useState(false);
  const [selection, setSelection] = useState<Selection>({
    day: today,
    postingId: null
  });
  const panelRef = useRef<HTMLDivElement>(null);

  const days = useMemo(() => getMonthGrid(month), [month]);
  const entriesByDay = useMemo(() => {
    const savedByPostingId = new Map(
      savedPostings.map((saved) => [saved.jobPostingId, saved])
    );
    return groupEntriesByDay(
      savedOnly
        ? postings.filter((posting) => savedByPostingId.has(posting.id))
        : postings,
      savedByPostingId
    );
  }, [postings, savedOnly, savedPostings]);

  // 다른 달로 넘어가면 고른 날짜가 화면에 없으므로 그 달 1일을 보여준다.
  const selectedDay = days.includes(selection.day)
    ? selection.day
    : days.includes(today)
      ? today
      : `${month}-01`;

  useEffect(() => {
    if (!selection.postingId) return;
    panelRef.current
      ?.querySelector(`[data-posting-id="${selection.postingId}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [selection]);

  const goToMonth = (next: string) =>
    startTransition(() =>
      router.push(`/dashboard/calendar?month=${next}`, { scroll: false })
    );

  const select = (day: string, postingId: string | null) => {
    setSelection({ day, postingId });
    // 좁은 화면에서는 목록이 캘린더 아래에 있어 그쪽으로 옮겨준다.
    if (!window.matchMedia("(min-width: 1280px)").matches) {
      requestAnimationFrame(() =>
        panelRef.current?.scrollIntoView({ block: "start" })
      );
    } else {
      panelRef.current?.scrollTo({ top: 0 });
    }
  };

  const [year, monthNumber] = month.split("-").map(Number);

  return (
    <div
      className={css({
        alignItems: "start",
        display: "grid",
        gap: 6,
        gridTemplateColumns: {
          base: "minmax(0, 1fr)",
          xl: "minmax(0, 1fr) 360px"
        }
      })}
    >
      <Card className={css({ overflow: "hidden" })}>
        <div
          className={css({
            alignItems: "center",
            display: "flex",
            flexWrap: "wrap",
            gap: 2,
            justifyContent: "space-between",
            p: 3
          })}
        >
          <div className={css({ alignItems: "center", display: "flex", gap: 1 })}>
            <Button
              aria-label="이전 달"
              onClick={() => goToMonth(shiftMonth(month, -1))}
              size="icon"
              type="button"
              variant="ghost"
            >
              <ChevronLeft aria-hidden="true" className={css({ h: 5, w: 5 })} />
            </Button>
            <h2 aria-live="polite" className={css({ textStyle: "xl", whiteSpace: "nowrap" })}>
              {year}년 {monthNumber}월
            </h2>
            <Button
              aria-label="다음 달"
              onClick={() => goToMonth(shiftMonth(month, 1))}
              size="icon"
              type="button"
              variant="ghost"
            >
              <ChevronRight aria-hidden="true" className={css({ h: 5, w: 5 })} />
            </Button>
            <Button
              onClick={() => {
                select(today, null);
                if (month !== today.slice(0, 7)) goToMonth(today.slice(0, 7));
              }}
              size="sm"
              type="button"
              variant="outline"
            >
              오늘
            </Button>
          </div>
          <div aria-label="공고 범위" className={css({ display: "flex", gap: 1 })} role="group">
            <Button
              aria-pressed={!savedOnly}
              onClick={() => setSavedOnly(false)}
              size="sm"
              type="button"
              variant={savedOnly ? "ghost" : "secondary"}
            >
              전체
            </Button>
            <Button
              aria-pressed={savedOnly}
              onClick={() => setSavedOnly(true)}
              size="sm"
              type="button"
              variant={savedOnly ? "secondary" : "ghost"}
            >
              북마크만
            </Button>
          </div>
        </div>
        <div aria-busy={isPending} style={{ opacity: isPending ? 0.5 : 1 }}>
          <MonthGrid
            days={days}
            entriesByDay={entriesByDay}
            month={month}
            onSelect={select}
            selectedDay={selectedDay}
            today={today}
          />
        </div>
      </Card>

      <div
        className={css({
          scrollMarginTop: 4,
          xl: {
            maxH: "calc(100dvh - 2rem)",
            overflowY: "auto",
            position: "sticky",
            top: 4
          }
        })}
        ref={panelRef}
      >
        <DayPanel
          day={selectedDay}
          entries={entriesByDay.get(selectedDay) ?? []}
          highlightedPostingId={selection.postingId}
          key={selectedDay}
          savedPostings={savedPostings}
        />
      </div>
    </div>
  );
}
