"use server";

import { revalidatePath } from "next/cache";

import { SAVED_MEMO_MAX_LENGTH, updateSavedMemo } from "@/entities/saved-posting";
import { requireUser, UnauthorizedError } from "@/entities/session";
import { createSupabaseServerClient } from "@/shared/api-server";

export async function saveSavedMemo(
  savedPostingId: string,
  memo: string
): Promise<{ success: boolean; error?: string }> {
  const trimmed = memo.trim();
  if (trimmed.length > SAVED_MEMO_MAX_LENGTH) {
    return {
      success: false,
      error: `메모는 ${SAVED_MEMO_MAX_LENGTH}자까지 저장할 수 있습니다.`
    };
  }

  try {
    await requireUser();
    const supabase = await createSupabaseServerClient();
    await updateSavedMemo(supabase, savedPostingId, trimmed || null);

    revalidatePath("/dashboard/calendar");
    return { success: true };
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return { success: false, error: error.message };
    }

    console.error("[saveSavedMemo]", error);
    return { success: false, error: "메모를 저장하지 못했습니다." };
  }
}
