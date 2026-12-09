import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireUser } from "@/server/auth/session";
import { db } from "@/server/db";
import { getRoleModelPhotos } from "@/server/services/role-models";
import { getOnboarding } from "@/server/services/users";
import { IntroFlow } from "./intro-flow";

export const metadata: Metadata = { title: "آشنایی با پات" };

export default async function IntroPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string; replay?: string }>;
}) {
  const { user } = await requireUser();
  const { onboarded, roleModels } = await getOnboarding(user.id);
  // From the profile: ?edit=1 opens the picker to change the picks; ?replay=1 shows the
  // whole intro again (slides, then the picker with the current picks).
  const params = await searchParams;
  const mode = params.edit === "1" ? "edit" : params.replay === "1" ? "replay" : "first-run";
  if (onboarded && mode === "first-run") redirect("/");

  const photos = await getRoleModelPhotos(db);
  return <IntroFlow mode={mode} initial={roleModels} photos={photos} />;
}
