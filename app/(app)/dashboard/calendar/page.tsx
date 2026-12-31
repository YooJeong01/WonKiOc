import Link from "next/link";
import { redirect } from "next/navigation";

import { listCalendarPostings, listPostingsByKind } from "@/entities/job-posting";
import { listSavedPostingsWithDetail } from "@/entities/saved-posting";
import { getUser } from "@/entities/session";
import { createSupabaseServerClient } from "@/shared/api-server";
import { Button } from "@/shared/ui/button";
import { CalendarView, getMonthGrid, toKstDay } from "@/widgets/saved-calendar";
import { css } from "../../../../styled-system/css";

type DashboardCalendarPageProps = {
  searchParams?: Promise<{ month?: string }>;
};

export default async function DashboardCalendarPage({
  searchParams
}: DashboardCalendarPageProps) {
  const user = await getUser();
  if (!user) {
    redirect("/login");
  }

  const supabase = await createSupabaseServerClient();
  const now = new Date();
  const today = toKstDay(now);
  const requestedMonth = (await searchParams)?.month ?? "";
  const month = /^20\d{2}-(0[1-9]|1[0-2])$/.test(requestedMonth)
    ? requestedMonth
    : today.slice(0, 7);
  const days = getMonthGrid(month);
  const [postings, soon, ongoing, always, closed, savedPostings] = await Promise.all([
    listCalendarPostings(supabase, { from: days[0], to: days[days.length - 1] }),
    listPostingsByKind(supabase, { kind: "soon", limit: 20, offset: 0 }),
    listPostingsByKind(supabase, { kind: "ongoing", limit: 20, offset: 0 }),
    listPostingsByKind(supabase, { kind: "always", limit: 20, offset: 0 }),
    listPostingsByKind(supabase, { kind: "closed", limit: 20, offset: 0 }),
    listSavedPostingsWithDetail(supabase)
  ]);

  return (
    <div
      className={css({
        display: "grid",
        gap: 6,
        gridTemplateColumns: "minmax(0, 1fr)"
      })}
      data-wide-page
    >
        <header
          className={css({
            alignItems: { md: "flex-start" },
            borderBottomWidth: "1px",
            borderColor: "border",
            display: "flex",
            flexDirection: { base: "column", md: "row" },
            gap: 4,
            justifyContent: "space-between",
            pb: 5
          })}
        >
          <div>
            <h1 className={css({ textStyle: "3xl" })}>
              채용 캘린더
            </h1>
          </div>
          <div className={css({ display: "flex", flexWrap: "wrap", gap: 2 })}>
            <Button asChild size="sm" variant="outline">
              <Link href="/dashboard">대시보드</Link>
            </Button>
            <Button asChild size="sm" variant="outline">
              <Link href="/dashboard/analyses">기업분석 목록</Link>
            </Button>
          </div>
        </header>

        <CalendarView
          month={month}
          now={now.toISOString()}
          postingLists={{ always, closed, ongoing, soon }}
          postings={postings}
          savedPostings={savedPostings}
          today={today}
        />
    </div>
  );
}
