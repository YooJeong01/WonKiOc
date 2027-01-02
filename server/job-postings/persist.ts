/**
 * 수집된 공고를 Supabase에 삽입하는 로직.
 *
 * sync-dart-corp-codes.ts와 동일한 배치 처리 패턴.
 * 같은 링크의 공고가 이미 있으면 새로 넣지 않고 마감일만 최신으로 맞춘다.
 * 사이트가 달라도 같은 공고는 upsert + ignoreDuplicates 로 거른다.
 */
import { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../supabase/types';
import { extractCareerLevel } from './career-level';
import { endOfDayKstToIso } from './kst-deadline';
import { getPostingKey } from './posting-key';
import type { CollectedJobPosting, InsertResult, JobPostingSource } from './types';

const BATCH_SIZE = 100;

export async function insertCollectedJobPostings(
  admin: SupabaseClient<Database>,
  userId: string,
  postings: CollectedJobPosting[],
  source: JobPostingSource
): Promise<InsertResult> {
  let inserted = 0;
  let skipped = 0;

  // 입력값 검증: url 또는 rawText 중 하나는 필수
  const validated = postings.filter((p) => p.url || p.rawText);
  if (validated.length < postings.length) {
    console.warn(`  ⚠ url/rawText 둘 다 없는 공고 ${postings.length - validated.length}건 스킵`);
  }

  // 검색어가 여러 개면 같은 공고가 여러 번 잡힌다.
  const seenKeys = new Set<string>();
  const unique = validated.filter((p) => {
    const key = getPostingKey(p.url, source);
    if (!key) return true;
    if (seenKeys.has(key)) return false;
    seenKeys.add(key);
    return true;
  });
  skipped += validated.length - unique.length;

  // 배치 처리
  for (let i = 0; i < unique.length; i += BATCH_SIZE) {
    const batch = unique.slice(i, i + BATCH_SIZE).map((p) => {
      // 날짜 파싱: 유효하지 않은 형식은 null로 처리
      const parseDate = (dateStr?: string | Date): string | null => {
        if (!dateStr) return null;
        try {
          return new Date(dateStr).toISOString().split('T')[0];
        } catch {
          console.warn(`  ⚠ 날짜 파싱 실패: "${dateStr}"`);
          return null;
        }
      };

      const parseDeadline = (dateStr?: string | Date): string | null => {
        if (!dateStr) return null;
        if (dateStr instanceof Date) return dateStr.toISOString();

        const value = dateStr.trim();
        if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
          return endOfDayKstToIso(value);
        }

        // 시간대 표기가 없는 시각은 한국 시각이다. 그대로 넘기면 UTC 서버에서 9시간 늦게 저장된다.
        const hasOffset = /(Z|[+-]\d{2}:?\d{2})$/i.test(value);

        try {
          return new Date(
            hasOffset ? value : `${value.replace(" ", "T")}+09:00`
          ).toISOString();
        } catch {
          console.warn(`  ⚠ 마감일 파싱 실패: "${dateStr}"`);
          return null;
        }
      };

      return {
        user_id: userId,
        company_name_raw: p.companyNameRaw,
        role: p.role,
        employment_type: p.employmentType,
        career_level: p.careerLevel ?? extractCareerLevel(`${p.role} ${p.rawText ?? ''}`),
        posted_at: parseDate(p.postedAt),
        deadline: parseDeadline(p.deadline),
        url: p.url || null,
        raw_text: p.rawText || null,
        source
      };
    });

    const newRows = await skipKnownPostings(admin, userId, batch);
    if (newRows.length === 0) {
      skipped += batch.length;
      console.log(`  ✓ 배치 ${Math.floor(i / BATCH_SIZE) + 1}: 0 삽입, ${batch.length} 중복 스킵`);
      continue;
    }

    const { error, data } = await admin
      .from('job_postings')
      .upsert(newRows, {
        onConflict: 'user_id,company_key,role_norm,employment_type,posted_at',
        ignoreDuplicates: true
      })
      .select('id');

    if (error) {
      console.error(`배치 ${Math.floor(i / BATCH_SIZE) + 1} upsert 실패:`, error);
      throw error;
    }

    // ignoreDuplicates: true 이면 중복 행은 응답에 포함되지 않으므로
    // 삽입된 행 개수는 returned data 길이
    const batchInserted = data?.length ?? 0;
    inserted += batchInserted;
    skipped += batch.length - batchInserted;

    console.log(`  ✓ 배치 ${Math.floor(i / BATCH_SIZE) + 1}: ${batchInserted} 삽입, ${batch.length - batchInserted} 중복 스킵`);
  }

  return { inserted, skipped };
}

type NewPostingRow = Database['public']['Tables']['job_postings']['Insert'] & {
  source: string;
};

/**
 * 같은 링크로 이미 저장된 공고를 빼고 돌려준다.
 * 이미 있는 공고는 마감일이 바뀌었으면 그것만 고친다. 직접 입력한 공고는 건드리지 않는다.
 */
async function skipKnownPostings<Row extends NewPostingRow>(
  admin: SupabaseClient<Database>,
  userId: string,
  rows: Row[]
): Promise<Row[]> {
  const keys = rows
    .map((row) => getPostingKey(row.url, row.source))
    .filter((key) => key !== null);
  if (keys.length === 0) return rows;

  const { data, error } = await admin
    .from('job_postings')
    .select('id, posting_key, deadline, source')
    .eq('user_id', userId)
    .in('posting_key', keys);
  if (error) throw error;

  const knownByKey = new Map(data.map((known) => [known.posting_key, known]));
  const newRows: Row[] = [];

  for (const row of rows) {
    const key = getPostingKey(row.url, row.source);
    const known = key ? knownByKey.get(key) : undefined;
    if (!known) {
      newRows.push(row);
      continue;
    }

    const isDeadlineChanged =
      Boolean(row.deadline) &&
      (!known.deadline ||
        new Date(row.deadline!).getTime() !== new Date(known.deadline).getTime());
    if (known.source === 'manual' || !isDeadlineChanged) continue;

    const { error: updateError } = await admin
      .from('job_postings')
      .update({ deadline: row.deadline })
      .eq('id', known.id);
    if (updateError) throw updateError;
  }

  return newRows;
}
