"use server";

import { revalidatePath } from "next/cache";

import {
  addPlannerItem,
  CATEGORY_ORDER,
  deletePlannerItem,
  importPlannerItems,
  PLAN_SEED,
  setPlannerItemDone,
  setPlannerItemMinutes,
  type PlannerCategory
} from "@/entities/planner-item";
import { requireUser, UnauthorizedError } from "@/entities/session";
import { createSupabaseServerClient } from "@/shared/api-server";

type ActionResult = { success: boolean; error?: string; imported?: number };

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function fail(label: string, error: unknown, message: string): ActionResult {
  if (error instanceof UnauthorizedError) {
    return { success: false, error: error.message };
  }
  console.error(`[${label}]`, error);
  return { success: false, error: message };
}

function refresh() {
  revalidatePath("/dashboard/planner");
}

export type AddPlannerItemInput = {
  title: string;
  startDate?: string | null;
  endDate?: string | null;
  category?: PlannerCategory | null;
  plannedMinutes?: number | null;
};

export async function addPlannerTodo(input: AddPlannerItemInput): Promise<ActionResult> {
  const title = input.title.trim();
  if (title.length < 1 || title.length > 200) {
    return { success: false, error: "할 일은 1~200자로 적어 주세요." };
  }
  const startDate = input.startDate || null;
  const endDate = input.endDate || null;
  if ((startDate && !DATE_RE.test(startDate)) || (endDate && !DATE_RE.test(endDate))) {
    return { success: false, error: "날짜 형식이 올바르지 않습니다." };
  }
  if (endDate && (!startDate || endDate < startDate)) {
    return { success: false, error: "끝나는 날은 시작일 이후여야 합니다." };
  }
  if (input.category && !CATEGORY_ORDER.includes(input.category)) {
    return { success: false, error: "분류가 올바르지 않습니다." };
  }
  const minutes = input.plannedMinutes ?? null;
  if (minutes !== null && (!Number.isInteger(minutes) || minutes < 0 || minutes > 1440)) {
    return { success: false, error: "시간은 0~1440분 사이 정수로 입력해 주세요." };
  }

  try {
    const user = await requireUser();
    const supabase = await createSupabaseServerClient();
    await addPlannerItem(supabase, user.id, {
      title,
      startDate,
      endDate,
      category: input.category ?? null,
      plannedMinutes: minutes
    });
    refresh();
    return { success: true };
  } catch (error) {
    return fail("addPlannerTodo", error, "할 일을 추가하지 못했습니다.");
  }
}

export async function togglePlannerItemDone(
  id: string,
  done: boolean
): Promise<ActionResult> {
  try {
    await requireUser();
    const supabase = await createSupabaseServerClient();
    await setPlannerItemDone(supabase, id, done);
    refresh();
    return { success: true };
  } catch (error) {
    return fail("togglePlannerItemDone", error, "완료 상태를 바꾸지 못했습니다.");
  }
}

export async function updatePlannerItemMinutes(
  id: string,
  plannedMinutes: number | null
): Promise<ActionResult> {
  if (
    plannedMinutes !== null &&
    (!Number.isInteger(plannedMinutes) || plannedMinutes < 0 || plannedMinutes > 1440)
  ) {
    return { success: false, error: "시간은 0~1440분 사이 정수로 입력해 주세요." };
  }
  try {
    await requireUser();
    const supabase = await createSupabaseServerClient();
    await setPlannerItemMinutes(supabase, id, plannedMinutes);
    refresh();
    return { success: true };
  } catch (error) {
    return fail("updatePlannerItemMinutes", error, "시간을 저장하지 못했습니다.");
  }
}

export async function removePlannerItem(id: string): Promise<ActionResult> {
  try {
    await requireUser();
    const supabase = await createSupabaseServerClient();
    await deletePlannerItem(supabase, id);
    refresh();
    return { success: true };
  } catch (error) {
    return fail("removePlannerItem", error, "삭제하지 못했습니다.");
  }
}

/** 프로젝트 문서(취준_큰틀·취준_주간계획)의 일정을 가져온다. 이미 가져온 항목은 건너뛴다. */
export async function importPlanFromDocs(): Promise<ActionResult> {
  try {
    const user = await requireUser();
    const supabase = await createSupabaseServerClient();
    const imported = await importPlannerItems(supabase, user.id, PLAN_SEED);
    refresh();
    return { success: true, imported };
  } catch (error) {
    return fail("importPlanFromDocs", error, "문서 일정을 가져오지 못했습니다.");
  }
}
