import type { SavedPostingWithDetail } from "@/entities/saved-posting";
import { Tag } from "@/shared/ui/tag";
import { css } from "../../../../styled-system/css";

import { formatDay } from "../lib/calendar-days";
import { getOngoingSaved, type CalendarEntry } from "../lib/day-entries";
import { PostingCard, type PanelItem } from "./posting-card";

type DayPanelProps = {
  day: string;
  entries: CalendarEntry[];
  highlightedPostingId: string | null;
  savedPostings: SavedPostingWithDetail[];
  today: string;
};

export function DayPanel({
  day,
  entries,
  highlightedPostingId,
  savedPostings,
  today
}: DayPanelProps) {
  const ongoing = getOngoingSaved(savedPostings, day).map((saved) => ({
    posting: saved.posting,
    saved
  }));

  const ending = entries.filter((entry) => entry.kind === "end");
  const closed = ending.filter((entry) => entry.isClosed);

  return (
    <div className={css({ display: "grid", gap: 5, p: "2px" })}>
      <h2 aria-live="polite" className={css({ textStyle: "lg" })}>
        {formatDay(day)}
      </h2>
      {day >= today ? (
        <PostingSection
          emptyText="이날 마감될 공고가 없습니다."
          highlightedPostingId={highlightedPostingId}
          items={ending.filter((entry) => !entry.isClosed)}
          title="곧 마감될 공고"
          tone="closing"
        />
      ) : null}
      {closed.length > 0 || day < today ? (
        <PostingSection
          emptyText="이날 마감된 공고가 없습니다."
          highlightedPostingId={highlightedPostingId}
          items={closed}
          title="마감된 공고"
          tone="closed"
        />
      ) : null}
      <PostingSection
        emptyText="이날 시작하는 공고가 없습니다."
        highlightedPostingId={highlightedPostingId}
        items={entries.filter((entry) => entry.kind === "start")}
        title="시작 공고"
      />
      <PostingSection
        emptyText="진행 중인 북마크 공고가 없습니다."
        highlightedPostingId={null}
        items={ongoing}
        title="진행 중인 북마크"
      />
    </div>
  );
}

function PostingSection({
  emptyText,
  highlightedPostingId,
  items,
  title,
  tone
}: {
  emptyText: string;
  highlightedPostingId: string | null;
  items: PanelItem[];
  title: string;
  tone?: "closed" | "closing";
}) {
  return (
    <section className={css({ display: "grid", gap: 2 })}>
      <h3
        className={css({
          alignItems: "center",
          display: "flex",
          fontWeight: 700,
          gap: 2,
          textStyle: "sm"
        })}
      >
        {title}
        <Tag variant={tone === "closing" ? "red" : "gray"}>{items.length}건</Tag>
      </h3>
      {items.length > 0 ? (
        items.map((item) => (
          <PostingCard
            tone={tone}
            isHighlighted={item.posting.id === highlightedPostingId}
            item={item}
            key={item.posting.id}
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
