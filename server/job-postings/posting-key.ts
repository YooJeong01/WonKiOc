/**
 * 링크가 가리키는 공고를 구분하는 키.
 * DB의 generated 컬럼 job_postings.posting_key 와 같은 규칙이어야 한다
 * (supabase/migrations/20270103001000_job_postings_posting_key.sql).
 */
export function getPostingKey(
  url: string | null | undefined,
  source: string
): string | null {
  const trimmed = url?.trim();
  if (!trimmed) return null;

  const saraminId = /saramin\.co\.kr.*[?&]rec_idx=\d+/.test(trimmed)
    ? /[?&]rec_idx=(\d+)/.exec(trimmed)?.[1]
    : undefined;
  if (saraminId) return `saramin:${saraminId}`;

  return source === 'manual' ? trimmed : trimmed.split('#')[0].split('?')[0];
}
