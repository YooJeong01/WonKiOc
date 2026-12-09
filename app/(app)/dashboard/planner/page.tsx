import { redirect } from "next/navigation";

import { listPlannerItems } from "@/entities/planner-item";
import { getUser } from "@/entities/session";
import { createSupabaseServerClient } from "@/shared/api-server";
import { PlannerView } from "@/widgets/planner";
import { css } from "../../../../styled-system/css";

export default async function DashboardPlannerPage() {
  const user = await getUser();
  if (!user) {
    redirect("/login");
  }

  const supabase = await createSupabaseServerClient();
  const items = await listPlannerItems(supabase);

  return (
    <div className={css({ display: "grid", gap: 6 })}>
      <header
        className={css({
          borderBottomWidth: "1px",
          borderColor: "border",
          pb: 5
        })}
      >
        <p className={css({ color: "textMuted", fontWeight: 500, textStyle: "sm" })}>
          투두와 연결된 일정
        </p>
        <h1 className={css({ mt: 2, textStyle: "3xl" })}>플래너</h1>
      </header>
      <PlannerView items={items} />
    </div>
  );
}
