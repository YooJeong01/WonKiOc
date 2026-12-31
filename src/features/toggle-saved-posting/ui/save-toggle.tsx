"use client";

import { Bookmark, BookmarkCheck, Loader2 } from "lucide-react";
import { useState, useTransition } from "react";

import { Button } from "@/shared/ui/button";
import { css } from "../../../../styled-system/css";

import { toggleSavedPosting } from "../lib/actions.server";

type SaveToggleProps = {
  jobPostingId: string;
  initialSaved: boolean;
  className?: string;
  /** 있으면 북마크를 풀기 전에 이 문구로 확인을 받는다. */
  confirmRemoveMessage?: string;
  /** 있으면 글자 없이 책갈피 아이콘만 보여주고, 이 문구를 버튼 이름으로 쓴다. */
  iconLabel?: string;
};

export function SaveToggle({
  className,
  confirmRemoveMessage,
  iconLabel,
  initialSaved,
  jobPostingId
}: SaveToggleProps) {
  const [isSaved, setIsSaved] = useState(initialSaved);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    const next = !isSaved;
    if (!next && confirmRemoveMessage && !window.confirm(confirmRemoveMessage)) {
      return;
    }
    setError(null);
    setIsSaved(next);

    startTransition(async () => {
      const result = await toggleSavedPosting(jobPostingId, next);
      if (!result.success) {
        setIsSaved(!next);
        setError(result.error ?? "북마크 상태를 바꾸지 못했습니다.");
      }
    });
  }

  return (
    <div className={className}>
      <Button
        aria-pressed={isSaved}
        disabled={isPending}
        aria-label={iconLabel}
        onClick={handleClick}
        size={iconLabel ? "icon" : "default"}
        title={iconLabel ? (isSaved ? "북마크 풀기" : "북마크") : undefined}
        type="button"
        variant={iconLabel ? "ghost" : "secondary"}
      >
        {iconLabel ? (
          <Bookmark
            aria-hidden="true"
            className={css({ h: 5, w: 5 })}
            fill={isSaved ? "currentColor" : "none"}
            strokeWidth={2}
            style={{ color: isSaved ? "var(--colors-highlight)" : "var(--colors-border-strong)" }}
          />
        ) : isPending ? (
          <Loader2 aria-hidden="true" className="size-4 animate-spin" />
        ) : isSaved ? (
          <BookmarkCheck aria-hidden="true" className="size-4" />
        ) : (
          <Bookmark aria-hidden="true" className="size-4" />
        )}
        {iconLabel ? null : isSaved ? "북마크됨" : "북마크"}
      </Button>
      {error ? (
        <p
          className={css({ color: "dangerText", mt: 2, textStyle: "sm" })}
          role="alert"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
