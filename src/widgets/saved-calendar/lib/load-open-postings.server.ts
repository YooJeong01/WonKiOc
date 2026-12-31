"use server";

import {
  listOpenPostings,
  type CalendarPosting,
  type OpenPostingKind
} from "@/entities/job-posting";
import { requireUser } from "@/entities/session";
import { createSupabaseServerClient } from "@/shared/api-server";

const LOAD_MORE_COUNT = 20;

/** 실패하면 null. */
export async function loadOpenPostings(
  kind: OpenPostingKind,
  offset: number
): Promise<CalendarPosting[] | null> {
  try {
    await requireUser();
    const supabase = await createSupabaseServerClient();
    const { postings } = await listOpenPostings(supabase, {
      kind,
      limit: LOAD_MORE_COUNT,
      offset: Math.max(0, Math.floor(offset))
    });
    return postings;
  } catch (error) {
    console.error("[loadOpenPostings]", error);
    return null;
  }
}
