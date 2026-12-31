"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";

import {
  getSoonLimit,
  type CalendarPosting,
  type PostingListKind,
  type PostingListPage
} from "@/entities/job-posting";
import type { SavedPostingWithDetail } from "@/entities/saved-posting";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { css } from "../../../../styled-system/css";

import { getMonthGrid, shiftMonth } from "../lib/calendar-days";
import { groupEntriesByDay } from "../lib/day-entries";
import { DayPanel } from "./day-panel";
import { MonthGrid } from "./month-grid";
import { PostingListPanel } from "./posting-list-panel";

const PANEL_TABS = [
  { value: "day", label: "전체" },
  { value: "soon", label: "곧 마감" },
  { value: "ongoing", label: "진행 중" },
  { value: "always", label: "상시" },
  { value: "closed", label: "마감됨" }
] as const;

type CalendarViewProps = {
  month: string;
  /** 서버가 화면을 만든 시각. 마감이 지났는지 서버와 브라우저가 같은 기준으로 판단한다. */
  now: string;
  postingLists: Record<PostingListKind, PostingListPage>;
  postings: CalendarPosting[];
  savedPostings: SavedPostingWithDetail[];
  today: string;
};

type Selection = { day: string; postingId: string | null };

export function CalendarView({
  month,
  now,
  postingLists,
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
  const [panelTab, setPanelTab] = useState<PostingListKind | "day">("day");
  const panelRef = useRef<HTMLDivElement>(null);

  const days = useMemo(() => getMonthGrid(month), [month]);
  const savedByPostingId = useMemo(
    () => new Map(savedPostings.map((saved) => [saved.jobPostingId, saved])),
    [savedPostings]
  );
  const entriesByDay = useMemo(
    () =>
      groupEntriesByDay(
        savedOnly
          ? postings.filter((posting) => savedByPostingId.has(posting.id))
          : postings,
        savedByPostingId,
        now
      ),
    [now, postings, savedByPostingId, savedOnly]
  );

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
    setPanelTab("day");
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
              모든 공고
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
        <div
          aria-label="목록 종류"
          className={css({
            bg: "bg",
            display: "flex",
            gap: 1,
            mb: 3,
            p: "2px",
            xl: { position: "sticky", top: 0, zIndex: 1 }
          })}
          role="group"
        >
          {PANEL_TABS.map(({ label, value }) => (
            <Button
              aria-pressed={panelTab === value}
              className={css({ flex: "1 1 auto" })}
              key={value}
              onClick={() => {
                setPanelTab(value);
                panelRef.current?.scrollTo({ top: 0 });
              }}
              size="sm"
              style={{ paddingInline: "4px" }}
              type="button"
              variant={panelTab === value ? "secondary" : "ghost"}
            >
              {label}
            </Button>
          ))}
        </div>
        {panelTab === "day" ? (
          <DayPanel
            day={selectedDay}
            entries={entriesByDay.get(selectedDay) ?? []}
            highlightedPostingId={selection.postingId}
            key={selectedDay}
            savedPostings={savedPostings}
            today={today}
          />
        ) : (
          <PostingListPanel
            initial={
              savedOnly
                ? pickSaved(savedPostings, panelTab, now)
                : postingLists[panelTab]
            }
            key={`${panelTab}-${savedOnly}`}
            kind={panelTab}
            savedByPostingId={savedByPostingId}
          />
        )}
      </div>
    </div>
  );
}

/** "북마크만"일 때는 이미 받아둔 북마크에서 고른다. */
function pickSaved(
  savedPostings: SavedPostingWithDetail[],
  kind: PostingListKind,
  nowIso: string
): PostingListPage {
  const now = new Date(nowIso).getTime();
  const soonLimit = getSoonLimit(now).getTime();
  const postings = savedPostings
    .map((saved) => saved.posting)
    .filter(({ deadline }) => {
      if (!deadline) return kind === "always";
      const time = new Date(deadline).getTime();
      if (kind === "closed") return time < now;
      if (kind === "soon") return now <= time && time <= soonLimit;
      return kind === "ongoing" && now <= time;
    })
    .sort((a, b) => (a.deadline ?? "").localeCompare(b.deadline ?? ""));

  if (kind === "closed") postings.reverse();
  return { postings, total: postings.length };
}
