-- 20270103001000_job_postings_posting_key.sql
-- 같은 공고가 수정일이 바뀔 때마다 새로 저장되던 문제 해결.
--
-- 기존 중복 기준(job_postings_dedup)에는 posted_at 이 들어 있는데, 사람인은 공고를
-- 수정하면 그 날짜가 바뀐다. 링크가 가리키는 공고 자체를 기준으로 하는 키를 추가한다.
--   * 사람인: 검색어 등에 따라 주소가 달라지므로 공고 번호(rec_idx)만 쓴다.
--   * 다른 수집처: 물음표 뒤를 뗀 주소.
--   * 직접 입력: 물음표 뒤가 공고를 구분할 수 있어 주소 그대로.
-- server/job-postings/posting-key.ts 와 같은 규칙이어야 한다.
begin;

alter table public.job_postings add column posting_key text generated always as (
  case
    when btrim(coalesce(url, '')) = '' then null
    when url ~ 'saramin\.co\.kr.*[?&]rec_idx=\d+'
      then 'saramin:' || substring(url from '[?&]rec_idx=(\d+)')
    when source = 'manual' then btrim(url)
    else split_part(split_part(btrim(url), '#', 1), '?', 1)
  end
) stored;

comment on column public.job_postings.posting_key is '링크가 가리키는 공고를 구분하는 키. 사용자별로 유일.';

-- 중복군마다 남길 한 건을 고른다: 북마크 > 기업분석·지원동기 연결 > 가장 먼저 저장된 것.
create temporary table posting_duplicates on commit drop as
select
  id,
  first_value(id) over w as keep_id,
  row_number() over w as rn
from public.job_postings as jp
where posting_key is not null
window w as (
  partition by user_id, posting_key
  order by
    exists (select 1 from public.saved_postings s where s.job_posting_id = jp.id) desc,
    (
      exists (select 1 from public.company_analyses a where a.job_posting_id = jp.id)
      or exists (select 1 from public.motivation_drafts m where m.job_posting_id = jp.id)
    ) desc,
    created_at,
    id
);

-- 마감일은 가장 최근에 수집한 값으로 맞춘다 (마감이 연장된 공고).
update public.job_postings as kept
set deadline = latest.deadline
from (
  select distinct on (d.keep_id) d.keep_id, jp.deadline
  from posting_duplicates d
  join public.job_postings jp on jp.id = d.id
  where jp.deadline is not null
  order by d.keep_id, jp.created_at desc
) as latest
where kept.id = latest.keep_id
  and kept.source <> 'manual'
  and kept.deadline is distinct from latest.deadline;

delete from public.job_postings
where id in (select id from posting_duplicates where rn > 1);

alter table public.job_postings add constraint job_postings_posting_key_unique
  unique (user_id, posting_key);

commit;
