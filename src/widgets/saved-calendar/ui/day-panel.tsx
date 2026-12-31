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
};

export function DayPanel({
  day,
  entries,
  highlightedPostingId,
  savedPostings
}: DayPanelProps) {
  const ongoing = getOngoingSaved(savedPostings, day).map((saved) => ({
    posting: saved.posting,
    saved
  }));

  return (
    <div className={css({ display: "grid", gap: 5, p: "2px" })}>
      <h2 aria-live="polite" className={css({ textStyle: "lg" })}>
        {formatDay(day)}
      </h2>
      <PostingSection
        closing
        emptyText="이날 마감하는 공고가 없습니다."
        highlightedPostingId={highlightedPostingId}
        items={entries.filter((entry) => entry.kind === "end")}
        title="마감 공고"
      />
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
  closing = false,
  emptyText,
  highlightedPostingId,
  items,
  title
}: {
  closing?: boolean;
  emptyText: string;
  highlightedPostingId: string | null;
  items: PanelItem[];
  title: string;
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
        <Tag variant={closing ? "red" : "gray"}>{items.length}건</Tag>
      </h3>
      {items.length > 0 ? (
        items.map((item) => (
          <PostingCard
            closing={closing}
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
