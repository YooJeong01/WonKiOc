"use client";

import { ko } from "date-fns/locale/ko";
import { format, getDay, parse, startOfWeek } from "date-fns";
import { ExternalLink } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Calendar, dateFnsLocalizer, Views } from "react-big-calendar";

import { formatDeadline } from "@/entities/job-posting";
import type { SavedPostingWithDetail } from "@/entities/saved-posting";
import { SavedMemoForm } from "@/features/edit-saved-memo";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { Tag } from "@/shared/ui/tag";
import { css } from "../../../../styled-system/css";

import {
  getEventsOnDate,
  splitByDeadline,
  toSavedCalendarEvents,
  type SavedCalendarEvent
} from "../lib/to-events";

const locales = { ko };
const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date(), { locale: ko }),
  getDay,
  locales
});

const messages = { showMore: (total: number) => `+${total}개` };

type Selection =
  | { kind: "event"; event: SavedCalendarEvent }
  | { kind: "date"; date: Date };

type CalendarViewProps = {
  savedPostings: SavedPostingWithDetail[];
};

export function CalendarView({ savedPostings }: CalendarViewProps) {
  const [selected, setSelected] = useState<Selection | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const events = useMemo(
    () => toSavedCalendarEvents(savedPostings),
    [savedPostings]
  );

  useEffect(() => {
    if (selected) {
      panelRef.current?.scrollIntoView({ block: "nearest" });
    }
  }, [selected]);

  const selectDate = (date: Date) => setSelected({ kind: "date", date });

  return (
    <div
      className={css({
        display: "grid",
        gap: 6,
        gridTemplateColumns: "minmax(0, 1fr)"
      })}
    >
      <Card className={css({ h: "680px", p: 3 })}>
        <Calendar
          culture="ko"
          defaultView={Views.MONTH}
          doShowMoreDrillDown={false}
          endAccessor="end"
          events={events}
          localizer={localizer}
          messages={messages}
          components={{ event: DotEvent }}
          onSelectEvent={(event: SavedCalendarEvent) =>
            setSelected({ kind: "event", event })
          }
          onSelectSlot={({ start }) => selectDate(start)}
          onShowMore={(_events, date) => selectDate(date)}
          selectable
          startAccessor="start"
          views={[Views.MONTH]}
        />
      </Card>

      {selected ? (
        <div
          aria-live="polite"
          ref={panelRef}
        >
          {selected.kind === "date" ? (
            <DayPostings date={selected.date} events={events} />
          ) : (
            <SelectedPostingPanel event={selected.event} />
          )}
        </div>
      ) : null}
    </div>
  );
}

function DayPostings({
  date,
  events
}: {
  date: Date;
  events: SavedCalendarEvent[];
}) {
  const { closing, ongoing } = splitByDeadline(
    getEventsOnDate(events, date),
    date
  );

  return (
    <div className={css({ display: "grid", gap: 6 })}>
      <h2 className={css({ textStyle: "lg" })}>
        {format(date, "M월 d일 (EEE)", { locale: ko })}
      </h2>
      <PostingSection
        closing
        emptyText="이날 마감하는 공고가 없습니다."
        events={closing}
        title="마감 공고"
      />
      <PostingSection
        emptyText="진행 중인 공고가 없습니다."
        events={ongoing}
        title="진행 중인 공고"
      />
    </div>
  );
}

function PostingSection({
  closing = false,
  emptyText,
  events,
  title
}: {
  closing?: boolean;
  emptyText: string;
  events: SavedCalendarEvent[];
  title: string;
}) {
  return (
    <section className={css({ display: "grid", gap: 3 })}>
      <h3
        className={css({
          alignItems: "center",
          display: "flex",
          fontWeight: 700,
          gap: 2,
          textStyle: "md"
        })}
      >
        {title}
        <Tag variant={closing ? "red" : "gray"}>{events.length}건</Tag>
      </h3>
      {events.length > 0 ? (
        events.map((event) => (
          <SelectedPostingPanel
            closing={closing}
            event={event}
            key={event.resource.id}
          />
        ))
      ) : (
        <p className={css({ color: "textMuted", textStyle: "sm" })}>
          {emptyText}
        </p>
      )}
    </section>
  );
}

function DotEvent({ event }: { event: SavedCalendarEvent; title?: string }) {
  return (
    <span
      aria-label={event.title}
      className={css({
        bg: "tagBlue.text",
        borderRadius: "pill",
        display: "block",
        h: "7px",
        w: "7px"
      })}
      title={event.title}
    />
  );
}

function SelectedPostingPanel({
  closing = false,
  event
}: {
  closing?: boolean;
  event: SavedCalendarEvent;
}) {
  const posting = event.resource.posting;

  return (
    <Card className={css({ p: 5 })}>
      <div
        className={css({
          alignItems: { md: "flex-start" },
          display: "flex",
          flexDirection: { base: "column", md: "row" },
          gap: 3,
          justifyContent: "space-between"
        })}
      >
        <div className={css({ minW: 0 })}>
          <p className={css({ color: "textMuted", textStyle: "sm" })}>
            {posting.companyNameRaw ?? "회사명 미입력"}
          </p>
          <h4 className={css({ mt: 1, textStyle: "lg" })}>
            {posting.role}
          </h4>
          <Tag
            className={css({ fontWeight: 700, mt: 2 })}
            variant={closing ? "red" : posting.deadline ? "yellow" : "gray"}
          >
            {formatDeadline(posting.deadline)}
          </Tag>
        </div>
        {posting.url ? (
          <Button asChild variant="secondary">
            <a href={posting.url} rel="noreferrer" target="_blank">
              <ExternalLink aria-hidden="true" className="size-4" />
              원문 보기
            </a>
          </Button>
        ) : null}
      </div>
      <SavedMemoForm
        initialMemo={event.resource.memo}
        label={`${posting.companyNameRaw ?? posting.role} 메모`}
        savedPostingId={event.resource.id}
      />
    </Card>
  );
}
