"use server";

import {
  listAlwaysOpenPostings,
  type CalendarPosting
} from "@/entities/job-posting";
import { requireUser } from "@/entities/session";
import { createSupabaseServerClient } from "@/shared/api-server";

const LOAD_MORE_COUNT = 20;

/** 실패하면 null. */
export async function loadAlwaysOpenPostings(
  offset: number
): Promise<CalendarPosting[] | null> {
  try {
    await requireUser();
    const supabase = await createSupabaseServerClient();
    const { postings } = await listAlwaysOpenPostings(supabase, {
      offset: Math.max(0, Math.floor(offset)),
      limit: LOAD_MORE_COUNT
    });
    return postings;
  } catch (error) {
    console.error("[loadAlwaysOpenPostings]", error);
    return null;
  }
}
