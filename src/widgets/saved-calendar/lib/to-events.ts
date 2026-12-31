import type { SavedPostingWithDetail } from "@/entities/saved-posting";

export type SavedCalendarEvent = {
  title: string;
  start: Date;
  end: Date;
  resource: SavedPostingWithDetail;
};

export function toSavedCalendarEvents(
  savedPostings: SavedPostingWithDetail[]
): SavedCalendarEvent[] {
  return savedPostings.map((savedPosting) => {
    const start = parseDate(
      savedPosting.posting.postedAt ?? savedPosting.createdAt
    );
    const end = parseDate(savedPosting.posting.deadline ?? null) ?? start;

    return {
      title: [
        savedPosting.posting.companyNameRaw ?? "회사명 미입력",
        savedPosting.posting.role
      ].join(" · "),
      start,
      end,
      resource: savedPosting
    };
  });
}

/** 해당 날짜에 걸쳐 있는 일정 전부. 마감이 가까운 순. */
export function getEventsOnDate(
  events: SavedCalendarEvent[],
  date: Date
): SavedCalendarEvent[] {
  const day = startOfDay(date).getTime();

  return events
    .filter((event) => event.start.getTime() <= day && day <= event.end.getTime())
    .sort((a, b) => a.end.getTime() - b.end.getTime());
}

/** 그날 마감하는 공고와 아직 진행 중인 공고로 나눈다. 마감일이 없으면 진행 중이다. */
export function splitByDeadline(
  events: SavedCalendarEvent[],
  date: Date
): { closing: SavedCalendarEvent[]; ongoing: SavedCalendarEvent[] } {
  const day = startOfDay(date).getTime();
  const isClosing = (event: SavedCalendarEvent) =>
    Boolean(event.resource.posting.deadline) && event.end.getTime() === day;

  return {
    closing: events.filter(isClosing),
    ongoing: events.filter((event) => !isClosing(event))
  };
}

function parseDate(value: string | null): Date {
  if (!value) {
    return startOfDay(new Date());
  }
  return startOfDay(new Date(value));
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}
