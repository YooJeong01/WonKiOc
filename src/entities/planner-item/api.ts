import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/shared/api";

import type { NewPlannerItem, PlannerItem } from "./model";

type Row = Database["public"]["Tables"]["planner_items"]["Row"];
type Insert = Database["public"]["Tables"]["planner_items"]["Insert"];

function mapRow(row: Row): PlannerItem {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    kind: row.kind,
    category: row.category,
    dayType: row.day_type,
    startDate: row.start_date,
    endDate: row.end_date,
    dueMonth: row.due_month,
    plannedMinutes: row.planned_minutes,
    done: row.done,
    doneAt: row.done_at,
    note: row.note,
    source: row.source,
    createdAt: row.created_at
  };
}

function toInsert(userId: string, item: NewPlannerItem): Insert {
  return {
    user_id: userId,
    title: item.title,
    kind: item.kind ?? "todo",
    category: item.category ?? null,
    day_type: item.dayType ?? null,
    start_date: item.startDate ?? null,
    end_date: item.endDate ?? null,
    due_month: item.dueMonth ?? null,
    planned_minutes: item.plannedMinutes ?? null,
    note: item.note ?? null,
    source: item.source ?? null
  };
}

/** RLS가 현재 사용자의 항목만 노출한다. */
export async function listPlannerItems(
  supabase: SupabaseClient<Database>
): Promise<PlannerItem[]> {
  const { data, error } = await supabase
    .from("planner_items")
    .select("*")
    .order("start_date", { ascending: true, nullsFirst: false })
    .order("created_at", { ascending: true });

  if (error) throw error;
  return data.map(mapRow);
}

export async function addPlannerItem(
  supabase: SupabaseClient<Database>,
  userId: string,
  item: NewPlannerItem
): Promise<PlannerItem> {
  const { data, error } = await supabase
    .from("planner_items")
    .insert(toInsert(userId, item))
    .select()
    .single();

  if (error) throw error;
  return mapRow(data);
}

/** (user_id, source) 가 이미 있으면 건너뛰고, 새로 들어간 개수를 돌려준다. */
export async function importPlannerItems(
  supabase: SupabaseClient<Database>,
  userId: string,
  items: NewPlannerItem[]
): Promise<number> {
  const { data, error } = await supabase
    .from("planner_items")
    .upsert(
      items.map((item) => toInsert(userId, item)),
      { onConflict: "user_id,source", ignoreDuplicates: true }
    )
    .select("id");

  if (error) throw error;
  return data.length;
}

export async function setPlannerItemDone(
  supabase: SupabaseClient<Database>,
  id: string,
  done: boolean
): Promise<void> {
  const { error } = await supabase
    .from("planner_items")
    .update({
      done,
      done_at: done ? new Date().toISOString() : null,
      updated_at: new Date().toISOString()
    })
    .eq("id", id);

  if (error) throw error;
}

export async function setPlannerItemMinutes(
  supabase: SupabaseClient<Database>,
  id: string,
  plannedMinutes: number | null
): Promise<void> {
  const { error } = await supabase
    .from("planner_items")
    .update({
      planned_minutes: plannedMinutes,
      updated_at: new Date().toISOString()
    })
    .eq("id", id);

  if (error) throw error;
}

export async function deletePlannerItem(
  supabase: SupabaseClient<Database>,
  id: string
): Promise<void> {
  const { error } = await supabase.from("planner_items").delete().eq("id", id);
  if (error) throw error;
}
