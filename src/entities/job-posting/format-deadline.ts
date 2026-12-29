const dateFormatter = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  month: "long",
  day: "numeric",
  weekday: "short"
});

const timeFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Seoul",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23"
});

/** 시각 없이 날짜만 아는 공고는 `endOfDayKstToIso`가 이 시각으로 저장한다. */
const DATE_ONLY_TIME = "23:59:59";

/** 한국 시간 기준 마감 표기. 마감 시각을 아는 공고만 시:분을 덧붙인다. */
export function formatDeadline(deadlineIso: string | null): string {
  if (!deadlineIso) return "마감 미정";

  const deadline = new Date(deadlineIso);
  const date = `마감 ${dateFormatter.format(deadline)}`;
  const time = timeFormatter.format(deadline);

  return time === DATE_ONLY_TIME ? date : `${date} ${time.slice(0, 5)}`;
}
