import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/shared/api";

import { extractCareerLevel } from "@server/job-postings/career-level";
import { endOfDayKstToIso } from "@server/job-postings/kst-deadline";
import type {
  CalendarPosting,
  CareerLevel,
  EmploymentType,
  JobPosting,
  NewJobPostingInput,
  PostingListKind,
  PostingListPage
} from "./model";

type JobPostingRow = Database["public"]["Tables"]["job_postings"]["Row"];

export type ListJobPostingsOptions = {
  q?: string;
  employmentType?: EmploymentType;
  careerLevel?: CareerLevel;
  source?: string;
  showClosed?: boolean;
  onlyClosed?: boolean;
  page?: number;
  limit?: number;
};

export type ListJobPostingsResult = {
  rows: JobPosting[];
  total: number;
  page: number;
  totalPages: number;
};

function mapRow(row: JobPostingRow): JobPosting {
  return {
    id: row.id,
    companyNameRaw: row.company_name_raw,
    role: row.role,
    employmentType: row.employment_type as EmploymentType,
    careerLevel: row.career_level as CareerLevel | null,
    postedAt: row.posted_at,
    deadline: row.deadline,
    source: row.source,
    url: row.url,
    rawText: row.raw_text,
    createdAt: row.created_at
  };
}

export async function insertJobPosting(
  supabase: SupabaseClient<Database>,
  userId: string,
  input: NewJobPostingInput
): Promise<JobPosting> {
  const { data, error } = await supabase
    .from("job_postings")
    .insert({
      user_id: userId,
      company_name_raw: input.companyNameRaw?.trim() || null,
      role: input.role.trim(),
      employment_type: input.employmentType,
      career_level:
        input.careerLevel ??
        extractCareerLevel(`${input.role} ${input.rawText ?? ""}`),
      posted_at: input.postedAt || null,
      deadline: input.deadline ? endOfDayKstToIso(input.deadline) : null,
      source: "manual",
      url: input.url?.trim() || null,
      raw_text: input.rawText?.trim() || null
    })
    .select()
    .single();

  if (error) {
    throw error;
  }
  return mapRow(data);
}

/** RLS가 `user_id = auth.uid()`로 필터링하므로 별도 where 절이 필요 없다. */
export async function listJobPostings(
  supabase: SupabaseClient<Database>
): Promise<JobPosting[]>;
export async function listJobPostings(
  supabase: SupabaseClient<Database>,
  opts: ListJobPostingsOptions
): Promise<ListJobPostingsResult>;
export async function listJobPostings(
  supabase: SupabaseClient<Database>,
  opts?: ListJobPostingsOptions
): Promise<JobPosting[] | ListJobPostingsResult> {
  if (!opts) {
    const { data, error } = await supabase
      .from("job_postings")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      throw error;
    }
    return data.map(mapRow);
  }

  const limit = opts.limit ?? 10;
  const page = Math.max(1, Math.floor(opts.page ?? 1));
  const from = (page - 1) * limit;
  const to = from + limit - 1;
  const now = new Date().toISOString();
  let query = supabase
    .from("job_postings")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range(from, to);

  const q = opts.q?.trim();
  if (q) {
    query = query.or(
      `company_name_raw.ilike.%${escapeLike(q)}%,role.ilike.%${escapeLike(q)}%`
    );
  }
  if (opts.employmentType) {
    query = query.eq("employment_type", opts.employmentType);
  }
  if (opts.careerLevel) {
    query = query.eq("career_level", opts.careerLevel);
  }
  if (opts.source) {
    query = query.eq("source", opts.source);
  }
  if (opts.onlyClosed) {
    query = query.lt("deadline", now);
  } else if (!opts.showClosed) {
    query = query.or(`deadline.is.null,deadline.gte.${now}`);
  }

  const { data, error, count } = await query;

  if (error) {
    throw error;
  }

  const rows = data.map(mapRow);
  const total = count ?? rows.length;
  return {
    rows,
    total,
    page,
    totalPages: Math.ceil(total / limit)
  };
}

/** Supabase가 한 번에 돌려주는 최대 행 수. */
const PAGE_SIZE = 1000;

const CALENDAR_COLUMNS = "id, company_name_raw, role, posted_at, deadline, url";

function mapCalendarRow(
  row: Pick<
    JobPostingRow,
    "id" | "company_name_raw" | "role" | "posted_at" | "deadline" | "url"
  >
): CalendarPosting {
  return {
    id: row.id,
    companyNameRaw: row.company_name_raw,
    role: row.role,
    postedAt: row.posted_at,
    deadline: row.deadline,
    url: row.url
  };
}

/** 이 일수 안에 마감하면 "곧 마감"으로 본다. */
export const SOON_DAYS = 7;

/**
 * 분류별 공고 한 페이지. RLS가 본인 공고만 노출한다.
 * - ongoing: 마감일이 남은 공고, 마감이 가까운 순
 * - soon: 그중 SOON_DAYS일 안에 마감하는 공고
 * - always: 마감일이 없는 상시 공고, 최근에 등록된 순
 * - closed: 마감이 지난 공고, 최근에 마감된 순
 */
export async function listPostingsByKind(
  supabase: SupabaseClient<Database>,
  { kind, limit, offset }: { kind: PostingListKind; limit: number; offset: number }
): Promise<PostingListPage> {
  let query = supabase
    .from("job_postings")
    .select(CALENDAR_COLUMNS, { count: "exact" });

  const now = Date.now();
  if (kind === "always") {
    query = query.is("deadline", null).order("created_at", { ascending: false });
  } else if (kind === "closed") {
    query = query
      .lt("deadline", new Date(now).toISOString())
      .order("deadline", { ascending: false });
  } else {
    query = query.gte("deadline", new Date(now).toISOString()).order("deadline");
    if (kind === "soon") {
      query = query.lte("deadline", getSoonLimit(now).toISOString());
    }
  }

  const { data, error, count } = await query
    .order("id")
    .range(offset, offset + limit - 1);

  if (error) {
    throw error;
  }

  return { postings: data.map(mapCalendarRow), total: count ?? data.length };
}

export function getSoonLimit(now: number): Date {
  return new Date(now + SOON_DAYS * 86_400_000);
}

/**
 * 기간(한국 날짜, 양 끝 포함) 안에 시작하거나 마감하는 공고.
 * 마감일이 없는 상시 공고는 뺀다. RLS가 본인 공고만 노출한다.
 */
export async function listCalendarPostings(
  supabase: SupabaseClient<Database>,
  { from, to }: { from: string; to: string }
): Promise<CalendarPosting[]> {
  const deadlineFrom = new Date(`${from}T00:00:00+09:00`).toISOString();
  const deadlineTo = endOfDayKstToIso(to);
  const postings: CalendarPosting[] = [];

  for (let offset = 0; ; offset += PAGE_SIZE) {
    const { data, error } = await supabase
      .from("job_postings")
      .select(CALENDAR_COLUMNS)
      .not("deadline", "is", null)
      .or(
        `and(posted_at.gte.${from},posted_at.lte.${to}),and(deadline.gte.${deadlineFrom},deadline.lte.${deadlineTo})`
      )
      .order("id")
      .range(offset, offset + PAGE_SIZE - 1);

    if (error) {
      throw error;
    }

    postings.push(...data.map(mapCalendarRow));

    if (data.length < PAGE_SIZE) {
      return postings;
    }
  }
}

function escapeLike(value: string): string {
  return value.replace(/[%_]/g, (char) => `\\${char}`);
}
