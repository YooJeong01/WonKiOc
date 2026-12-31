"use client";

import { StickyNote } from "lucide-react";
import { type FormEvent, useState, useTransition } from "react";

import { SAVED_MEMO_MAX_LENGTH } from "@/entities/saved-posting";
import { Button } from "@/shared/ui/button";
import { Textarea } from "@/shared/ui/textarea";
import { css } from "../../../../styled-system/css";

import { saveSavedMemo } from "../lib/actions.server";

type SavedMemoProps = {
  initialMemo: string | null;
  label: string;
  savedPostingId: string;
};

/** 평소에는 메모를 작은 한 덩이 글로만 보여주고, 누르면 고칠 수 있게 펼친다. */
export function SavedMemo({
  initialMemo,
  label,
  savedPostingId
}: SavedMemoProps) {
  const [memo, setMemo] = useState(initialMemo ?? "");
  const [savedMemo, setSavedMemo] = useState(initialMemo ?? "");
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);

    startTransition(async () => {
      const result = await saveSavedMemo(savedPostingId, memo).catch(() => ({
        success: false,
        error: undefined
      }));
      if (result.success) {
        setMemo(memo.trim());
        setSavedMemo(memo.trim());
        setIsEditing(false);
      } else {
        setError(result.error ?? "메모를 저장하지 못했습니다.");
      }
    });
  }

  function handleCancel() {
    setMemo(savedMemo);
    setError(null);
    setIsEditing(false);
  }

  if (!isEditing) {
    return (
      <button
        aria-label={savedMemo ? `${label} 고치기: ${savedMemo}` : `${label} 쓰기`}
        className={css({
          alignItems: "flex-start",
          bg: "transparent",
          borderRadius: "4px",
          cursor: "pointer",
          display: "flex",
          fontSize: "12px",
          gap: 1,
          lineHeight: "18px",
          mt: 1,
          py: "3px",
          textAlign: "left",
          w: "full",
          _hover: { textDecoration: "underline" },
          _focusVisible: { outline: "2px solid", outlineColor: "link" }
        })}
        onClick={() => setIsEditing(true)}
        style={{
          color: savedMemo
            ? "var(--colors-tag-green-text)"
            : "var(--colors-text-muted)"
        }}
        type="button"
      >
        <StickyNote
          aria-hidden="true"
          className={css({ flexShrink: 0, h: "14px", mt: "2px", w: "14px" })}
        />
        <span
          className={css({
            lineClamp: 2,
            minW: 0,
            overflowWrap: "anywhere",
            whiteSpace: "pre-wrap"
          })}
        >
          {savedMemo || "메모 추가"}
        </span>
      </button>
    );
  }

  return (
    <form
      className={css({ display: "grid", gap: 2, mt: 2, pb: 1, pr: 2 })}
      onSubmit={handleSubmit}
    >
      <Textarea
        aria-label={label}
        autoFocus
        maxLength={SAVED_MEMO_MAX_LENGTH}
        onChange={(event) => setMemo(event.target.value)}
        placeholder="메모를 남겨보세요"
        rows={3}
        value={memo}
      />
      {error ? (
        <p className={css({ color: "dangerText", textStyle: "xs" })} role="alert">
          {error}
        </p>
      ) : null}
      <div className={css({ display: "flex", gap: 1, justifyContent: "flex-end" })}>
        <Button disabled={isPending} onClick={handleCancel} size="sm" type="button" variant="ghost">
          취소
        </Button>
        <Button disabled={isPending} size="sm" type="submit">
          {isPending ? "저장 중" : "저장"}
        </Button>
      </div>
    </form>
  );
}
