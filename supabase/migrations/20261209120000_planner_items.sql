-- WonKiOc 투두·플래너: 할 일(todo)과 일정(event)을 한 테이블에 둔다.
--
-- 실행 방법: Supabase 대시보드 > SQL Editor 에 이 파일 전체를 붙여넣고 Run. (에이전트는 실행하지 않는다)
-- 대상 테이블: planner_items
--
-- 설계 메모
--   - kind = 'todo'  : 할 일. 날짜(start_date[~end_date]) 또는 월(due_month) 단위로 걸거나, 둘 다 비워 "날짜 미정".
--   - kind = 'event' : 알바·약속처럼 그날의 가용 시간을 바꾸는 일정. day_type 으로 구분한다.
--   - planned_minutes : "하루당" 배정 시간(분). 기간(start~end) 할 일이면 그 기간 매일 같은 값이 잡힌다.
--   - source : 프로젝트 문서에서 가져온 항목의 고유 키. (user_id, source) 유일 → 가져오기를 여러 번 눌러도 중복 안 됨.

create table if not exists public.planner_items (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users (id) on delete cascade,
  title           text not null check (char_length(title) between 1 and 200),
  kind            text not null default 'todo' check (kind in ('todo', 'event')),
  category        text check (category in ('coding', 'big', 'apply', 'interview', 'cs')),
  day_type        text check (day_type in ('work', 'appointment')),
  start_date      date,
  end_date        date,
  due_month       text check (due_month ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),
  planned_minutes integer check (planned_minutes between 0 and 1440),
  done            boolean not null default false,
  done_at         timestamptz,
  note            text,
  source          text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  check (end_date is null or (start_date is not null and end_date >= start_date)),
  check (day_type is null or kind = 'event'),
  check (kind <> 'event' or (day_type is not null and start_date is not null)),
  unique (user_id, source)
);

comment on table public.planner_items is '투두·플래너 항목. todo 는 날짜/월/미정, event 는 근무·약속 일정.';

create index if not exists planner_items_user_date_idx
  on public.planner_items (user_id, start_date);
create index if not exists planner_items_user_month_idx
  on public.planner_items (user_id, due_month);

alter table public.planner_items enable row level security;

drop policy if exists planner_items_all_own on public.planner_items;
create policy planner_items_all_own on public.planner_items
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
