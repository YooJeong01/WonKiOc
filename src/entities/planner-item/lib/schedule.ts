import {
  addDays,
  eachDayOfInterval,
  endOfMonth,
  format,
  parseISO,
  startOfMonth,
  startOfWeek
} from "date-fns";

import {
  CATEGORY_ORDER,
  type PlannerCategory,
  type PlannerItem
} from "../model";

export type DayKind = "free" | "work" | "appointment";

/**
 * 하루 시간 배분 기준(분). 출처: 프로젝트 문서 `취준_주간계획`의 "하루 구성".
 * - free(비근무일 9시간): 코테 2.5 / 큰 일 3.5 / 자소서·카드·지원 2 / 면접 0.5 / CS·회고 0.5
 * - work(근무일 약 4시간): 코테 1.5 / 지원·자소서·카드 1.5 / 면접 0.5 / 프로젝트 0.5
 * - appointment(약속일): 프로젝트 반복 작업 맡기기 0.5
 */
export const DAY_BUDGETS: Record<DayKind, Partial<Record<PlannerCategory, number>>> = {
  free: { coding: 150, big: 210, apply: 120, interview: 30, cs: 30 },
  work: { coding: 90, apply: 90, interview: 30, big: 30 },
  appointment: { big: 30 }
};

export const DAY_KIND_LABELS: Record<DayKind, string> = {
  free: "비근무일",
  work: "근무일",
  appointment: "약속일"
};

export function budgetTotal(kind: DayKind): number {
  return Object.values(DAY_BUDGETS[kind]).reduce((sum, v) => sum + (v ?? 0), 0);
}

export function toDateKey(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

export function toMonthKey(date: Date): string {
  return format(date, "yyyy-MM");
}

function lastDate(item: PlannerItem): string | null {
  return item.endDate ?? item.startDate;
}

export function coversDate(item: PlannerItem, dateKey: string): boolean {
  if (!item.startDate) return false;
  const end = lastDate(item) as string;
  // yyyy-MM-dd 문자열은 사전순 비교가 날짜순과 같다.
  return item.startDate <= dateKey && dateKey <= end;
}

export function itemsOnDate(items: PlannerItem[], dateKey: string): PlannerItem[] {
  return items.filter((item) => coversDate(item, dateKey));
}

export function dayKindFor(items: PlannerItem[], dateKey: string): DayKind {
  const events = items.filter(
    (item) => item.kind === "event" && coversDate(item, dateKey)
  );
  if (events.some((e) => e.dayType === "appointment")) return "appointment";
  if (events.some((e) => e.dayType === "work")) return "work";
  return "free";
}

export type DayAllocation = {
  dateKey: string;
  kind: DayKind;
  /** 그날 가용 시간(분) — 문서의 하루 구성 합계. */
  capacity: number;
  /** 할 일에 배정한 시간 합(분). */
  planned: number;
  /** 완료 처리된 할 일의 배정 시간 합(분). */
  donePlanned: number;
  byCategory: Record<PlannerCategory, number>;
  /** 분류 없이 배정한 시간(분). */
  uncategorized: number;
  /** 시간을 안 정한 할 일 개수. */
  unscheduledCount: number;
  over: boolean;
};

export function allocateDay(items: PlannerItem[], dateKey: string): DayAllocation {
  const kind = dayKindFor(items, dateKey);
  const todos = itemsOnDate(items, dateKey).filter((item) => item.kind === "todo");
  const byCategory = Object.fromEntries(
    CATEGORY_ORDER.map((c) => [c, 0])
  ) as Record<PlannerCategory, number>;
  let uncategorized = 0;
  let planned = 0;
  let donePlanned = 0;
  let unscheduledCount = 0;

  for (const todo of todos) {
    if (todo.plannedMinutes == null) {
      unscheduledCount += 1;
      continue;
    }
    planned += todo.plannedMinutes;
    if (todo.done) donePlanned += todo.plannedMinutes;
    if (todo.category) byCategory[todo.category] += todo.plannedMinutes;
    else uncategorized += todo.plannedMinutes;
  }

  const capacity = budgetTotal(kind);
  return {
    dateKey,
    kind,
    capacity,
    planned,
    donePlanned,
    byCategory,
    uncategorized,
    unscheduledCount,
    over: planned > capacity
  };
}

/** 월~일 주(월요일 시작). */
export function weekDateKeys(anchor: Date): string[] {
  const start = startOfWeek(anchor, { weekStartsOn: 1 });
  return Array.from({ length: 7 }, (_, i) => toDateKey(addDays(start, i)));
}

/** 월 달력 격자(월요일 시작, 주 단위로 채운 날짜 키). */
export function monthGridKeys(anchor: Date): string[] {
  const start = startOfWeek(startOfMonth(anchor), { weekStartsOn: 1 });
  const lastDay = endOfMonth(anchor);
  const end = addDays(startOfWeek(lastDay, { weekStartsOn: 1 }), 6);
  return eachDayOfInterval({ start, end }).map(toDateKey);
}

export function monthItems(items: PlannerItem[], monthKey: string): PlannerItem[] {
  return items.filter((item) => item.kind === "todo" && item.dueMonth === monthKey);
}

/** 날짜도 월도 없는 할 일. */
export function undatedItems(items: PlannerItem[]): PlannerItem[] {
  return items.filter(
    (item) => item.kind === "todo" && !item.startDate && !item.dueMonth
  );
}

export function parseDateKey(key: string): Date {
  return parseISO(key);
}

export function formatMinutes(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}분`;
  return m === 0 ? `${h}시간` : `${h}시간 ${m}분`;
}
