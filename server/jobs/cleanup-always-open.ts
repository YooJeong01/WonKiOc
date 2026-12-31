/**
 * 수집한 지 6개월이 지난 상시 공고(마감일 없음)를 지운다.
 * 직접 입력한 공고와 누군가 북마크한 공고는 남긴다.
 *
 *   pnpm exec tsx --env-file=.env.local server/jobs/cleanup-always-open.ts            # dry-run
 *   pnpm exec tsx --env-file=.env.local server/jobs/cleanup-always-open.ts --delete   # 실제 삭제
 */
import { createAdminClient } from "../supabase/admin";

const DO_DELETE = process.argv.includes("--delete");
const KEEP_MONTHS = 6;
const PAGE_SIZE = 1000;
const DELETE_CHUNK_SIZE = 100;

async function main(): Promise<void> {
  const userId = process.env.SCRAPE_OWNER_USER_ID;
  if (!userId) {
    throw new Error("❌ SCRAPE_OWNER_USER_ID 환경변수를 설정하세요.");
  }

  const admin = createAdminClient();
  const cutoff = new Date();
  cutoff.setUTCMonth(cutoff.getUTCMonth() - KEEP_MONTHS);

  const expiredIds: string[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    // 북마크를 함께 읽어 북마크가 하나도 없는 공고만 고른다.
    const { data, error } = await admin
      .from("job_postings")
      .select("id, saved_postings(id)")
      .eq("user_id", userId)
      .is("deadline", null)
      .neq("source", "manual")
      .lt("created_at", cutoff.toISOString())
      .order("id")
      .range(from, from + PAGE_SIZE - 1)
      .returns<{ id: string; saved_postings: { id: string }[] }[]>();
    if (error) throw error;

    expiredIds.push(
      ...data.filter((row) => row.saved_postings.length === 0).map((row) => row.id)
    );
    if (data.length < PAGE_SIZE) break;
  }

  console.log(`기준: ${cutoff.toISOString()} 이전에 수집한 상시 공고`);
  console.log(`${DO_DELETE ? "삭제 대상" : "삭제 후보"}: ${expiredIds.length}건`);

  if (!DO_DELETE) {
    console.log("Dry-run: 삭제 안 함. 실제로 지우려면 --delete.");
    return;
  }

  for (let i = 0; i < expiredIds.length; i += DELETE_CHUNK_SIZE) {
    const { error } = await admin
      .from("job_postings")
      .delete()
      .in("id", expiredIds.slice(i, i + DELETE_CHUNK_SIZE));
    if (error) throw error;
  }
  console.log(`✅ ${expiredIds.length}건 삭제 완료.`);
}

main().catch((error) => {
  console.error("❌ 오류:", error.message);
  process.exit(1);
});
