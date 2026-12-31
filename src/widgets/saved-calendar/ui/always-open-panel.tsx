"use client";

import { useState, useTransition } from "react";

import type { CalendarPosting } from "@/entities/job-posting";
import type { SavedPostingWithDetail } from "@/entities/saved-posting";
import { Button } from "@/shared/ui/button";
import { css } from "../../../../styled-system/css";

import { loadAlwaysOpenPostings } from "../lib/load-always-open.server";
import { PostingCard } from "./posting-card";

export type AlwaysOpenPostings = { postings: CalendarPosting[]; total: number };

export function AlwaysOpenPanel({
  initial,
  savedByPostingId
}: {
  initial: AlwaysOpenPostings;
  savedByPostingId: Map<string, SavedPostingWithDetail>;
}) {
  const [loaded, setLoaded] = useState(initial.postings);
  const [hasFailed, setHasFailed] = useState(false);
  const [isPending, startTransition] = useTransition();

  const loadMore = () =>
    startTransition(async () => {
      setHasFailed(false);
      const next = await loadAlwaysOpenPostings(loaded.length).catch(() => null);
      if (!next) {
        setHasFailed(true);
        return;
      }
      // 그사이 새 공고가 수집되면 순서가 밀려 같은 공고가 다시 올 수 있다.
      setLoaded((current) => {
        const ids = new Set(current.map((posting) => posting.id));
        return [...current, ...next.filter((posting) => !ids.has(posting.id))];
      });
    });

  if (initial.total === 0) {
    return (
      <p className={css({ color: "textMuted", textStyle: "sm" })}>
        상시 공고가 없습니다.
      </p>
    );
  }

  return (
    <div className={css({ display: "grid", gap: 3, p: "2px" })}>
      <p className={css({ color: "textMuted", textStyle: "sm" })}>
        마감일이 나와 있지 않은 공고입니다. 최근 등록순.
      </p>
      {loaded.map((posting) => (
        <PostingCard
          item={{ posting, saved: savedByPostingId.get(posting.id) }}
          key={posting.id}
        />
      ))}
      {hasFailed ? (
        <p className={css({ color: "dangerText", textStyle: "sm" })} role="alert">
          공고를 더 불러오지 못했습니다.
        </p>
      ) : null}
      {loaded.length < initial.total ? (
        <Button
          disabled={isPending}
          onClick={loadMore}
          type="button"
          variant="outline"
        >
          {isPending
            ? "불러오는 중"
            : `더 보기 (${loaded.length.toLocaleString("ko-KR")} / ${initial.total.toLocaleString("ko-KR")})`}
        </Button>
      ) : null}
    </div>
  );
}
