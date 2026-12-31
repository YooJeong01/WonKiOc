import type { CalendarPosting } from "@/entities/job-posting";
import type { SavedPostingWithDetail } from "@/entities/saved-posting";

import { toKstDay } from "./calendar-days";

export type CalendarEntry = {
  kind: "end" | "start";
  /** 마감 시각이 이미 지난 공고. */
  isClosed: boolean;
  posting: CalendarPosting;
  saved: SavedPostingWithDetail | undefined;
};

/** 좁은 칸에서 이름이 먼저 보이게 "(주)" 같은 법인 표기를 뺀다. */
export function getShortName(posting: CalendarPosting): string {
  const name = (posting.companyNameRaw ?? "")
    .replace(/주식회사|㈜|\(주\)|\(유\)|유한회사/g, "")
    .trim();
  return name || posting.companyNameRaw || posting.role;
}

const collator = new Intl.Collator("ko");

/** 날짜별 시작·마감 공고. 북마크, 아직 안 끝난 것, 마감, 회사 이름 순으로 정렬한다. */
export function groupEntriesByDay(
  postings: CalendarPosting[],
  savedByPostingId: Map<string, SavedPostingWithDetail>,
  now: string
): Map<string, CalendarEntry[]> {
  const nowTime = new Date(now).getTime();
  const entriesByDay = new Map<string, CalendarEntry[]>();
  const add = (day: string, entry: CalendarEntry) => {
    const entries = entriesByDay.get(day);
    if (entries) entries.push(entry);
    else entriesByDay.set(day, [entry]);
  };

  for (const posting of postings) {
    const saved = savedByPostingId.get(posting.id);
    const endDay = posting.deadline ? toKstDay(new Date(posting.deadline)) : null;

    const isClosed =
      posting.deadline !== null &&
      new Date(posting.deadline).getTime() < nowTime;

    if (endDay) add(endDay, { isClosed, kind: "end", posting, saved });
    // 하루짜리 공고는 마감으로만 보여준다.
    if (posting.postedAt && posting.postedAt !== endDay) {
      add(posting.postedAt, { isClosed, kind: "start", posting, saved });
    }
  }

  for (const entries of entriesByDay.values()) {
    entries.sort(
      (a, b) =>
        Number(Boolean(b.saved)) - Number(Boolean(a.saved)) ||
        Number(a.isClosed) - Number(b.isClosed) ||
        collator.compare(a.kind, b.kind) ||
        collator.compare(getShortName(a.posting), getShortName(b.posting))
    );
  }

  return entriesByDay;
}

/** 그날 시작·마감하지는 않지만 지원할 수 있는 북마크 공고. 마감이 가까운 순. */
export function getOngoingSaved(
  savedPostings: SavedPostingWithDetail[],
  day: string
): SavedPostingWithDetail[] {
  return savedPostings
    .filter(({ createdAt, posting }) => {
      // 시작일을 모르는 공고는 북마크한 날부터 진행 중으로 본다.
      const hasStarted = posting.postedAt
        ? posting.postedAt < day
        : toKstDay(new Date(createdAt)) <= day;
      return (
        hasStarted &&
        (!posting.deadline || day < toKstDay(new Date(posting.deadline)))
      );
    })
    .sort((a, b) =>
      (a.posting.deadline ?? "9999").localeCompare(b.posting.deadline ?? "9999")
    );
}
