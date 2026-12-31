import { redirect } from "next/navigation";

import { getUser } from "@/entities/session";
import { HeroView } from "@/views/hero";

export default async function HomePage() {
  if (await getUser()) {
    redirect("/dashboard/calendar");
  }

  return <HeroView />;
}
