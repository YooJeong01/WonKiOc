import { ExternalLink } from "lucide-react";

import { formatDeadline, type CalendarPosting } from "@/entities/job-posting";
import type { SavedPostingWithDetail } from "@/entities/saved-posting";
import { SavedMemoForm } from "@/features/edit-saved-memo";
import { SaveToggle } from "@/features/toggle-saved-posting";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { Tag } from "@/shared/ui/tag";
import { css } from "../../../../styled-system/css";

export type PanelItem = {
  posting: CalendarPosting;
  saved: SavedPostingWithDetail | undefined;
};

export function PostingCard({
  closing = false,
  isHighlighted = false,
  item: { posting, saved }
}: {
  closing?: boolean;
  isHighlighted?: boolean;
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
