/**
 * 사람인 스크래핑 클라이언트.
 *
 * 설정된 키워드들을 순회하며 검색 결과 페이지를 가져오고,
 * 각 페이지에서 공고들을 추출한다.
 *
 * 사람인은 한동안 접속이 통째로 안 될 때가 있다. 그때 모든 페이지를 끝까지 시도하면
 * 작업 시간을 넘겨 그 회차가 전부 사라지므로, 일찍 멈췄다가 잠시 뒤 남은 페이지만 이어 받는다.
 */
import { fetchWithRetry } from '../common/http';
import { ScrapeError } from '../common/types';
import { sleep, withJitter } from '../common/rate-limit';
import { MIN_DELAY_MS } from '../common/rate-limit';
import { filterRelevantPostings } from '../common/role-filter';
import { SCRAPER_USER_AGENT } from '../common/user-agent';
import { parseSearchResultPage } from './parser';
import { SARAMIN_BASE_URL, SARAMIN_SEARCH_ENDPOINT, SEARCH_KEYWORDS, MAX_PAGES_PER_KEYWORD } from './config';
import type { CollectedJobPosting } from '../../job-postings/types';

/** 이만큼 연달아 실패하면 사이트에 접속이 안 되는 것으로 보고 멈춘다. */
const MAX_CONSECUTIVE_FAILURES = 3;
/** 멈춘 뒤 이어서 시도하기 전에 기다리는 시간. 개수가 곧 재시도 횟수다. */
const RETRY_WAITS_MS = [3 * 60_000, 5 * 60_000];

type SearchPage = { keyword: string; page: number };

export interface SaraminCollectResult {
  collected: number;
  failedPages: number;
}

/**
 * 검색 결과를 키워드 단위로 모아 onPostings 에 넘긴다.
 * 중간에 작업이 끊겨도 그때까지 넘긴 공고는 저장돼 있다.
 */
export async function collectSaraminListings(
  onPostings: (postings: CollectedJobPosting[]) => Promise<void>
): Promise<SaraminCollectResult> {
  let pages: SearchPage[] = SEARCH_KEYWORDS.flatMap((keyword) =>
    Array.from({ length: MAX_PAGES_PER_KEYWORD }, (_, i) => ({ keyword, page: i + 1 }))
  );
  let collected = 0;

  if (pages.length === 0) {
    console.log('  ℹ️ SCRAPE_SEARCH_KEYWORDS 미설정, 키워드 없음');
  }

  for (let attempt = 0; pages.length > 0; attempt++) {
    const failed: SearchPage[] = [];
    let consecutiveFailures = 0;
    let pending: CollectedJobPosting[] = [];

    for (const [index, target] of pages.entries()) {
      if (consecutiveFailures >= MAX_CONSECUTIVE_FAILURES) {
        console.warn(`  ⚠ ${consecutiveFailures}번 연달아 실패해 멈춤`);
        failed.push(...pages.slice(index));
        break;
      }

      try {
        const postings = await fetchSearchPage(target);
        consecutiveFailures = 0;
        pending.push(...postings);
        console.log(`  ✓ "${target.keyword}" ${target.page}페이지: ${postings.length}건`);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        console.error(`  ✗ "${target.keyword}" ${target.page}페이지: ${msg}`);
        // 페이지는 받았는데 공고가 없는 경우는 다시 받아도 같다.
        if (err instanceof ScrapeError && err.code === 'PARSE_ERROR') {
          consecutiveFailures = 0;
        } else {
          consecutiveFailures++;
          failed.push(target);
        }
      }

      if (pages[index + 1]?.keyword !== target.keyword && pending.length > 0) {
        await onPostings(pending);
        collected += pending.length;
        pending = [];
      }
    }

    if (pending.length > 0) {
      await onPostings(pending);
      collected += pending.length;
    }

    pages = failed;
    if (pages.length === 0 || attempt >= RETRY_WAITS_MS.length) break;

    console.log(`\n⏳ 남은 ${pages.length}페이지를 ${RETRY_WAITS_MS[attempt] / 60_000}분 뒤 다시 시도`);
    await sleep(RETRY_WAITS_MS[attempt]);
  }

  return { collected, failedPages: pages.length };
}

async function fetchSearchPage({ keyword, page }: SearchPage): Promise<CollectedJobPosting[]> {
  const url = new URL(SARAMIN_SEARCH_ENDPOINT, SARAMIN_BASE_URL);
  // 사람인 검색 파라미터는 `searchword`. (기존 `searchKeyword` 는 무시돼
  // 키워드 없는 전체 목록이 나왔고, 그래서 무관 공고가 대량 유입됐다.)
  url.searchParams.set('searchword', keyword);
  url.searchParams.set('recruitPage', page.toString());

  await sleep(withJitter(MIN_DELAY_MS.saramin));

  const response = await fetchWithRetry(
    url.toString(),
    {
      headers: {
        'User-Agent': SCRAPER_USER_AGENT,
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'ko-KR,ko;q=0.9'
      }
    },
    { retries: 1 }
  );

  return filterRelevantPostings(parseSearchResultPage(await response.text()), 'saramin');
}
