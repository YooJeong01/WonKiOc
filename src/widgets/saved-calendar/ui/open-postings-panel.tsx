"use client";

import { useState, useTransition } from "react";

import {
  SOON_DAYS,
  type OpenPostingKind,
  type OpenPostings
} from "@/entities/job-posting";
import type { SavedPostingWithDetail } from "@/entities/saved-posting";
import { Button } from "@/shared/ui/button";
import { Tag } from "@/shared/ui/tag";
import { css } from "../../../../styled-system/css";

import { loadOpenPostings } from "../lib/load-open-postings.server";
import { PostingCard } from "./posting-card";

const HEADINGS: Record<OpenPostingKind, { title: string; description: string }> = {
  always: { title: "상시 공고", description: "마감일이 없는 공고, 최근 등록순" },
  ongoing: { title: "진행 중인 공고", description: "마감일이 남은 공고, 마감 가까운 순" },
  soon: { title: "곧 마감될 공고", description: `오늘부터 ${SOON_DAYS}일 안에 마감, 마감 가까운 순` }
};

export function OpenPostingsPanel({
  initial,
  kind,
  savedByPostingId
}: {
  initial: OpenPostings;
  kind: OpenPostingKind;
  savedByPostingId: Map<string, SavedPostingWithDetail>;
}) {
  const [loaded, setLoaded] = useState(initial.postings);
  const [hasFailed, setHasFailed] = useState(false);
  const [isPending, startTransition] = useTransition();
  const { title, description } = HEADINGS[kind];

  const loadMore = () =>
    startTransition(async () => {
      setHasFailed(false);
      const next = await loadOpenPostings(kind, loaded.length).catch(() => null);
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

  return (
    <div className={css({ display: "grid", gap: 2, p: "2px" })}>
      <div className={css({ mb: 1 })}>
        <h2
          className={css({
            alignItems: "center",
            display: "flex",
            gap: 2,
            textStyle: "lg"
          })}
        >
          {title}
          <Tag variant={kind === "soon" ? "red" : "gray"}>
            {initial.total.toLocaleString("ko-KR")}건
          </Tag>
        </h2>
        <p className={css({ color: "textMuted", mt: 1, textStyle: "xs" })}>
          {description}
        </p>
      </div>
      {loaded.length === 0 ? (
        <p className={css({ color: "textMuted", textStyle: "sm" })}>
          해당하는 공고가 없습니다.
        </p>
      ) : null}
      {loaded.map((posting) => (
        <PostingCard
          item={{ posting, saved: savedByPostingId.get(posting.id) }}
          key={posting.id}
          tone={kind === "soon" ? "closing" : undefined}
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
