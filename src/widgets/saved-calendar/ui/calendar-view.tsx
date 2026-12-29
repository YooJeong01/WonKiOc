"use client";

import { ko } from "date-fns/locale/ko";
import { format, getDay, parse, startOfWeek } from "date-fns";
import { ExternalLink } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Calendar, dateFnsLocalizer, Views } from "react-big-calendar";

import { formatDeadline } from "@/entities/job-posting";
import type { SavedPostingWithDetail } from "@/entities/saved-posting";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { Tag } from "@/shared/ui/tag";
import { css } from "../../../../styled-system/css";

import {
  getEventsOnDate,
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

type Selection = { title: string | null; events: SavedCalendarEvent[] };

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

  const selectDate = (date: Date) => {
    const dayEvents = getEventsOnDate(events, date);
    setSelected({
      title: `${format(date, "M월 d일 (EEE)", { locale: ko })} · ${dayEvents.length}건`,
      events: dayEvents
    });
  };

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
            setSelected({ title: null, events: [event] })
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
          className={css({ display: "grid", gap: 3 })}
          ref={panelRef}
        >
          {selected.title ? (
            <h2 className={css({ textStyle: "lg" })}>{selected.title}</h2>
          ) : null}
          {selected.events.map((event) => (
            <SelectedPostingPanel event={event} key={event.resource.id} />
          ))}
        </div>
      ) : null}
    </div>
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

function SelectedPostingPanel({ event }: { event: SavedCalendarEvent }) {
  const posting = event.resource.posting;
  const excerpt = posting.rawText?.slice(0, 300) ?? "저장된 본문이 없습니다.";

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
          <h3 className={css({ mt: 1, textStyle: "lg" })}>
            {posting.role}
          </h3>
          <Tag
            className={css({ fontWeight: 700, mt: 2 })}
            variant={posting.deadline ? "yellow" : "gray"}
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
      <p
        className={css({
          color: "textMuted",
          mt: 4,
          textStyle: "sm",
          whiteSpace: "pre-wrap"
        })}
      >
        {excerpt}
      </p>
    </Card>
  );
}
