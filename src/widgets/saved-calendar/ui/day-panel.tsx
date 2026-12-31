import { ExternalLink } from "lucide-react";

import { formatDeadline, type CalendarPosting } from "@/entities/job-posting";
import type { SavedPostingWithDetail } from "@/entities/saved-posting";
import { SavedMemoForm } from "@/features/edit-saved-memo";
import { SaveToggle } from "@/features/toggle-saved-posting";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { Tag } from "@/shared/ui/tag";
import { css } from "../../../../styled-system/css";

import { formatDay } from "../lib/calendar-days";
import { getOngoingSaved, type CalendarEntry } from "../lib/day-entries";

type PanelItem = {
  posting: CalendarPosting;
  saved: SavedPostingWithDetail | undefined;
};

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
    <div className={css({ display: "grid", gap: 6, p: "2px" })}>
      <h2 aria-live="polite" className={css({ textStyle: "xl" })}>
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

function PostingCard({
  closing,
  isHighlighted,
  item: { posting, saved }
}: {
  closing: boolean;
  isHighlighted: boolean;
  item: PanelItem;
}) {
  return (
    <Card
      className={css({ minW: 0, p: 4 })}
      data-posting-id={posting.id}
      style={
        isHighlighted ? { outline: "2px solid var(--colors-link)" } : undefined
      }
    >
      <p className={css({ color: "textMuted", textStyle: "sm" })}>
        {posting.companyNameRaw ?? "회사명 미입력"}
      </p>
      <h4
        className={css({
          fontWeight: 600,
          mt: 1,
          overflowWrap: "anywhere",
          textStyle: "md"
        })}
      >
        {posting.role}
      </h4>
      <Tag
        className={css({ fontWeight: 700, mt: 2 })}
        variant={closing ? "red" : posting.deadline ? "yellow" : "gray"}
      >
        {formatDeadline(posting.deadline)}
      </Tag>
      <div className={css({ display: "flex", flexWrap: "wrap", gap: 2, mt: 3 })}>
        <SaveToggle
          confirmRemoveMessage={
            saved?.memo
              ? "북마크를 풀면 이 공고에 적은 메모도 지워집니다. 풀까요?"
              : undefined
          }
          initialSaved={Boolean(saved)}
          jobPostingId={posting.id}
        />
        {posting.url ? (
          <Button asChild variant="secondary">
            <a href={posting.url} rel="noreferrer" target="_blank">
              <ExternalLink aria-hidden="true" className={css({ h: 4, w: 4 })} />
              원문 보기
            </a>
          </Button>
        ) : null}
      </div>
      {saved ? (
        <SavedMemoForm
          initialMemo={saved.memo}
          label={`${posting.companyNameRaw ?? posting.role} 메모`}
          savedPostingId={saved.id}
        />
      ) : null}
    </Card>
  );
}
