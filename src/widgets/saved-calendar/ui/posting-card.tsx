import { ExternalLink } from "lucide-react";

import { formatDeadline, type CalendarPosting } from "@/entities/job-posting";
import type { SavedPostingWithDetail } from "@/entities/saved-posting";
import { SavedMemo } from "@/features/edit-saved-memo";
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
  isHighlighted = false,
  item: { posting, saved },
  tone
}: {
  isHighlighted?: boolean;
  item: PanelItem;
  /** 곧 마감이면 빨강, 이미 마감됐으면 회색으로 마감일을 보여준다. */
  tone?: "closed" | "closing";
}) {
  const companyName = posting.companyNameRaw ?? "회사명 미입력";

  return (
    <Card
      className={css({ minW: 0, pl: 3, pr: 1, py: 2 })}
      data-posting-id={posting.id}
      style={
        isHighlighted ? { outline: "2px solid var(--colors-link)" } : undefined
      }
    >
      <div
        className={css({
          alignItems: "center",
          display: "grid",
          gap: 1,
          gridTemplateColumns: "minmax(0, 1fr) auto"
        })}
      >
        <div className={css({ minW: 0 })}>
          <p
            className={css({
              color: "textMuted",
              overflow: "hidden",
              textOverflow: "ellipsis",
              textStyle: "xs",
              whiteSpace: "nowrap"
            })}
          >
            {companyName}
          </p>
          <h4
            className={css({
              fontWeight: 600,
              lineClamp: 2,
              overflowWrap: "anywhere",
              textStyle: "sm"
            })}
            title={posting.role}
          >
            {posting.role}
          </h4>
          <Tag
            className={css({ fontWeight: 700, mt: 1 })}
            variant={
              tone === "closing"
                ? "red"
                : tone === "closed" || !posting.deadline
                  ? "gray"
                  : "yellow"
            }
          >
            {formatDeadline(posting.deadline)}
          </Tag>
        </div>
        <div className={css({ display: "flex" })}>
          <SaveToggle
            confirmRemoveMessage={
              saved?.memo
                ? "북마크를 풀면 이 공고에 적은 메모도 지워집니다. 풀까요?"
                : undefined
            }
            iconLabel={`${companyName} 북마크`}
            initialSaved={Boolean(saved)}
            jobPostingId={posting.id}
          />
          {posting.url ? (
            <Button asChild size="icon" variant="ghost">
              <a
                aria-label={`${companyName} 원문 보기`}
                href={posting.url}
                rel="noreferrer"
                target="_blank"
                title="원문 보기"
              >
                <ExternalLink aria-hidden="true" className={css({ h: 4, w: 4 })} />
              </a>
            </Button>
          ) : null}
        </div>
      </div>
      {saved ? (
        <SavedMemo
          initialMemo={saved.memo}
          label={`${companyName} 메모`}
          savedPostingId={saved.id}
        />
      ) : null}
    </Card>
  );
}
