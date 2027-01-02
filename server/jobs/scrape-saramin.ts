/**
 * 사람인 채용공고 스크래핑 잡.
 *
 * 설정된 검색 키워드로 사람인을 검색하고, 결과를 Supabase에 저장한다.
 * GitHub Actions 스케줄 또는 로컬 테스트용으로 실행.
 *
 * 실행:
 *   pnpm exec tsx --env-file=.env.local server/jobs/scrape-saramin.ts
 */
import { createAdminClient } from '../supabase/admin';
import { collectSaraminListings } from '../scraping/saramin/client';
import { insertCollectedJobPostings } from '../job-postings/persist';

async function main(): Promise<void> {
  const userId = process.env.SCRAPE_OWNER_USER_ID;
  if (!userId) {
    throw new Error('❌ SCRAPE_OWNER_USER_ID 환경변수를 설정하세요.');
  }

  console.log('🚀 사람인 스크래핑 시작\n');

  console.log('1️⃣  Supabase 연결');
  const admin = createAdminClient();
  console.log('  ✓ 연결됨\n');

  console.log('2️⃣  공고 검색·저장');
  let inserted = 0;
  let skipped = 0;
  const { collected, failedPages } = await collectSaraminListings(async (postings) => {
    const result = await insertCollectedJobPostings(admin, userId, postings, 'scrape_saramin');
    inserted += result.inserted;
    skipped += result.skipped;
  });

  console.log(`\n  총 ${collected}건 수집됨`);
  console.log(`  삽입: ${inserted}건`);
  console.log(`  중복 스킵: ${skipped}건`);

  if (failedPages > 0) {
    // 모은 공고는 이미 저장됐다. GitHub Actions 화면에서 빠진 회차를 알아볼 수 있게 실패로 남긴다.
    throw new Error(`사람인 ${failedPages}페이지를 끝내 받지 못함`);
  }
  console.log('\n✅ 완료');
}

main().catch((error) => {
  console.error('❌ 오류:', error.message);
  process.exit(1);
});
