-- 북마크한 공고별 메모. 비어 있으면 null.
-- RLS: 기존 saved_postings_all_own 정책(for all, 본인 행)이 update 에도 적용된다.
alter table public.saved_postings
  add column if not exists memo text
  check (memo is null or char_length(memo) <= 1000);

comment on column public.saved_postings.memo is '사용자가 공고별로 남기는 메모.';
