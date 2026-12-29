"use client";

import { type FormEvent, useState, useTransition } from "react";

import { SAVED_MEMO_MAX_LENGTH } from "@/entities/saved-posting";
import { Button } from "@/shared/ui/button";
import { FormStatusRow } from "@/shared/ui/form-status-row";
import { Textarea } from "@/shared/ui/textarea";
import { css } from "../../../../styled-system/css";

import { saveSavedMemo } from "../lib/actions.server";

type SavedMemoFormProps = {
  initialMemo: string | null;
  label: string;
  savedPostingId: string;
};

export function SavedMemoForm({
  initialMemo,
  label,
  savedPostingId
}: SavedMemoFormProps) {
  const [memo, setMemo] = useState(initialMemo ?? "");
  const [savedMemo, setSavedMemo] = useState(initialMemo ?? "");
  const [message, setMessage] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();
  const isDirty = memo.trim() !== savedMemo.trim();

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setMessage(null);

    startTransition(async () => {
      try {
        const result = await saveSavedMemo(savedPostingId, memo);
        if (result.success) {
          setSavedMemo(memo);
          setMessage({ type: "success", text: "저장했습니다." });
        } else {
          setMessage({
            type: "error",
            text: result.error ?? "메모를 저장하지 못했습니다."
          });
        }
      } catch {
        setMessage({ type: "error", text: "메모를 저장하지 못했습니다." });
      }
    });
  }

  return (
    <form
      className={css({ display: "grid", gap: 2, mt: 4 })}
      onSubmit={handleSubmit}
    >
      <Textarea
        aria-label={label}
        maxLength={SAVED_MEMO_MAX_LENGTH}
        onChange={(event) => {
          setMemo(event.target.value);
          setMessage(null);
        }}
        placeholder="메모를 남겨보세요"
        rows={2}
        value={memo}
      />
      {isDirty || message ? (
        <FormStatusRow message={message}>
          {isDirty ? (
            <Button disabled={isPending} size="sm" type="submit">
              {isPending ? "저장 중" : "메모 저장"}
            </Button>
          ) : null}
        </FormStatusRow>
      ) : null}
    </form>
  );
}
