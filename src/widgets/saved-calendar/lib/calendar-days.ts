/**
 * 날짜는 모두 한국 시간 기준 "YYYY-MM-DD" 문자열로 다룬다.
 * 서버(UTC)와 브라우저의 시간대가 달라도 같은 칸에 들어가고, 문자열 비교로 순서를 알 수 있다.
 */
const DAY_MS = 86_400_000;

const kstDayFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit"
});

const dayLabelFormatter = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "UTC",
  month: "long",
  day: "numeric",
  weekday: "short"
});

export function toKstDay(date: Date): string {
  return kstDayFormatter.format(date);
}

/** 그 달이 들어가는 일요일~토요일 주 전체 (28~42일). */
export function getMonthGrid(month: string): string[] {
  const [year, monthNumber] = month.split("-").map(Number);
  const first = Date.UTC(year, monthNumber - 1, 1);
  const last = Date.UTC(year, monthNumber, 0);
  const start = first - new Date(first).getUTCDay() * DAY_MS;
  const end = last + (6 - new Date(last).getUTCDay()) * DAY_MS;

  return Array.from({ length: (end - start) / DAY_MS + 1 }, (_, index) =>
    new Date(start + index * DAY_MS).toISOString().slice(0, 10)
  );
}

export function shiftMonth(month: string, amount: number): string {
  const [year, monthNumber] = month.split("-").map(Number);
  return new Date(Date.UTC(year, monthNumber - 1 + amount, 1))
    .toISOString()
    .slice(0, 7);
}

export function formatDay(day: string): string {
  return dayLabelFormatter.format(new Date(`${day}T00:00:00Z`));
}
