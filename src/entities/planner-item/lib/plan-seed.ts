import type { NewPlannerItem } from "../model";

/**
 * 프로젝트 문서 `취준_큰틀`, `취준_주간계획`(2026-12-09 갱신본 기준)에 적힌 일정·할 일만 옮긴 목록.
 * 문서에 없는 날짜·할 일은 넣지 않는다. 문서에 날짜가 없으면 월 단위(dueMonth) 또는 날짜 미정으로 둔다.
 * `source` 는 가져오기를 반복해도 중복되지 않게 하는 고유 키다.
 */
const WEEKLY = "취준_주간계획";
const OUTLINE = "취준_큰틀";

export const PLAN_SEED: NewPlannerItem[] = [
  // ── 12월 일정 (취준_주간계획) ──
  { source: "plan:work-1209", kind: "event", dayType: "work", title: "알바 1수업", startDate: "2026-12-09", note: WEEKLY },
  { source: "plan:work-1210", kind: "event", dayType: "work", title: "알바 1수업", startDate: "2026-12-10", note: WEEKLY },
  { source: "plan:work-1214-1217", kind: "event", dayType: "work", title: "알바 하루 2수업", startDate: "2026-12-14", endDate: "2026-12-17", note: WEEKLY },
  { source: "plan:work-1221", kind: "event", dayType: "work", title: "알바 1수업", startDate: "2026-12-21", note: WEEKLY },
  { source: "plan:away-1219", kind: "event", dayType: "appointment", title: "약속·여행 (Claude로 프로젝트 반복 작업만)", startDate: "2026-12-19", note: WEEKLY },
  { source: "plan:away-1222-1225", kind: "event", dayType: "appointment", title: "약속·여행 (Claude로 프로젝트 반복 작업만)", startDate: "2026-12-22", endDate: "2026-12-25", note: WEEKLY },

  // ── 날짜가 있는 할 일 ──
  { source: "plan:check-1213", title: "점검: 수면·피로와 완료율을 보고 분량 조정", startDate: "2026-12-13", note: WEEKLY },
  { source: "plan:check-1220", title: "점검: 수면·피로와 완료율을 보고 분량 조정", startDate: "2026-12-20", note: WEEKLY },
  { source: "plan:readme-1220", title: "WonKiOc 작업 결과를 확인하면서 README·오타 정리", category: "big", startDate: "2026-12-20", note: WEEKLY },
  { source: "plan:toss-deadline-1221", title: "점수가 필요한 공고는 12/21까지 제출 (토익스피킹 기존 성적 12/22 만료)", category: "apply", startDate: "2026-12-21", note: `${WEEKLY} · ${OUTLINE}` },
  { source: "plan:rag-review-1226-1229", title: "RAG: 도구 호출 1개 + 스트리밍 응답 + 근거 카드 화면 얹는 방향 검토", category: "big", startDate: "2026-12-26", endDate: "2026-12-29", note: OUTLINE },
  { source: "plan:toss-mock-1230", title: "토익스피킹 모의 진단 (준비 기간 결정)", startDate: "2026-12-30", note: WEEKLY },
  { source: "plan:jan-plan-1231", title: "토익스피킹 준비 기간을 1월 계획에 반영", startDate: "2026-12-31", note: WEEKLY },
  { source: "plan:toss-exam-0116", title: "토익스피킹 응시", startDate: "2027-01-16", note: `${WEEKLY} · ${OUTLINE}` },

  // ── 월 단위 목표 ──
  { source: "plan:m-2026-12-docs", title: "이력서·포폴 정비, 경험카드", category: "apply", dueMonth: "2026-12", note: WEEKLY },
  { source: "plan:m-2026-12-rag", title: "RAG 최소 파이프라인·정답표·검색 비교", category: "big", dueMonth: "2026-12", note: WEEKLY },
  { source: "plan:m-2026-12-apply", title: "지원 6~8곳 (맞춤 작성 3)", category: "apply", dueMonth: "2026-12", note: OUTLINE },
  { source: "plan:m-2027-01-toss", title: "토익스피킹 접수·준비·응시 (접수는 1월에 진행)", dueMonth: "2027-01", note: `${WEEKLY} · ${OUTLINE}` },
  { source: "plan:m-2027-01-rag", title: "RAG 평가·개선", category: "big", dueMonth: "2027-01", note: WEEKLY },
  { source: "plan:m-2027-01-apply", title: "지원 12곳 (맞춤 작성 4)", category: "apply", dueMonth: "2027-01", note: OUTLINE },
  { source: "plan:m-2027-02-rag", title: "RAG 근거 표시 화면·배포·README", category: "big", dueMonth: "2027-02", note: WEEKLY },
  { source: "plan:m-2027-02-check", title: "중간 점검 (2월 말)", dueMonth: "2027-02", note: `${WEEKLY} · ${OUTLINE}` },
  { source: "plan:m-2027-02-apply", title: "지원 12곳 (맞춤 작성 4)", category: "apply", dueMonth: "2027-02", note: OUTLINE },
  { source: "plan:m-2027-03-apply", title: "공채 집중: 지원 20곳 (맞춤 작성 8)", category: "apply", dueMonth: "2027-03", note: OUTLINE },
  { source: "plan:m-2027-04-apply", title: "공채 집중: 지원 20곳 (맞춤 작성 8)", category: "apply", dueMonth: "2027-04", note: OUTLINE },
  { source: "plan:m-2027-05-apply", title: "면접·막판 지원 15곳 (맞춤 작성 5)", category: "apply", dueMonth: "2027-05", note: OUTLINE },
  { source: "plan:m-2027-06-apply", title: "면접·막판 지원 15곳 (맞춤 작성 5)", category: "apply", dueMonth: "2027-06", note: OUTLINE },

  // ── 날짜 미정 (문서에 날짜가 없는 할 일) ──
  { source: "plan:rag-count", title: "RAG: 전체 사례 총 건수 확인 (키워드 13개 수집, 중복 제거). 300건 미만이면 MSDS를 더하거나 합치는 쪽으로 재검토", category: "big", note: OUTLINE },
  { source: "plan:checklist-project-col", title: "체크표의 프로젝트 칸 수정 (주제 확정 반영)", note: OUTLINE },
  { source: "plan:wonkioc-merge", title: "WonKiOc 작업 결과 확인 후 main 병합 여부 결정", note: OUTLINE },
  { source: "plan:resume-myclaude", title: "이력서·포트폴리오 PDF의 myClaude 표기 수정 시점 정하기", note: OUTLINE }
];
