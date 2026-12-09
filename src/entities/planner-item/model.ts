export type PlannerKind = "todo" | "event";
export type PlannerCategory = "coding" | "big" | "apply" | "interview" | "cs";
export type PlannerDayType = "work" | "appointment";

export type PlannerItem = {
  id: string;
  userId: string;
  title: string;
  kind: PlannerKind;
  category: PlannerCategory | null;
  dayType: PlannerDayType | null;
  /** yyyy-MM-dd. 날짜가 없으면 null (월 단위 또는 날짜 미정). */
  startDate: string | null;
  /** 기간 항목의 마지막 날(포함). 하루짜리면 null. */
  endDate: string | null;
  /** yyyy-MM. 월 단위 목표. */
  dueMonth: string | null;
  /** 하루당 배정 시간(분). */
  plannedMinutes: number | null;
  done: boolean;
  doneAt: string | null;
  note: string | null;
  source: string | null;
  createdAt: string;
};

export type NewPlannerItem = {
  title: string;
  kind?: PlannerKind;
  category?: PlannerCategory | null;
  dayType?: PlannerDayType | null;
  startDate?: string | null;
  endDate?: string | null;
  dueMonth?: string | null;
  plannedMinutes?: number | null;
  note?: string | null;
  source?: string | null;
};

export const CATEGORY_LABELS: Record<PlannerCategory, string> = {
  coding: "코테",
  big: "큰 일(프로젝트)",
  apply: "자소서·카드·지원",
  interview: "면접",
  cs: "CS·회고"
};

export const CATEGORY_ORDER: PlannerCategory[] = [
  "coding",
  "big",
  "apply",
  "interview",
  "cs"
];
