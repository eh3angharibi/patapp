import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/admin-shell";
import { RoleModelAvatar } from "@/components/learn/role-model-avatar";
import { BackLink } from "@/components/ui/back-link";
import { ROLE_MODELS } from "@/lib/role-models";
import { db } from "@/server/db";
import { getMediaPreviews } from "@/server/services/admin/media";
import { getRoleModelPhotos } from "@/server/services/role-models";
import { saveRoleModelPhotoAction } from "./actions";
import { PhotoForm } from "./photo-form";

export const metadata: Metadata = { title: "الگوهای مدیریتی" };

export default async function RoleModelsPage() {
  const photos = await getRoleModelPhotos(db);
  const previews = await getMediaPreviews(db, Object.values(photos));
  const groups = [
    { title: "مدیران ایرانی", items: ROLE_MODELS.filter((m) => m.origin === "iran") },
    { title: "مدیران جهانی", items: ROLE_MODELS.filter((m) => m.origin === "global") },
  ];

  return (
    <div className="space-y-6">
      <BackLink href="/admin/tracks" label="مسیرها" />
      <PageHeader
        title="الگوهای مدیریتی"
        description="مدیرانی که کاربران در معرفی اول انتخاب می‌کنند. تا عکسی بارگذاری نشده، حروف اول نام نشان داده می‌شود. فهرست افراد و سبکشان در کد (src/lib/role-models.ts) تعریف شده است."
      />
      {groups.map((g) => (
        <section key={g.title} className="space-y-2.5">
          <h2 className="font-black">{g.title}</h2>
          <ul className="grid gap-3 md:grid-cols-2">
            {g.items.map((m) => {
              const photo = photos[m.id];
              return (
                <li key={m.id} className="space-y-3 rounded-xl border bg-surface p-4 shadow-card">
                  <div className="flex items-center gap-3">
                    <RoleModelAvatar model={m} photo={photo} className="size-14 text-base" />
                    <div className="min-w-0">
                      <h3 className="font-bold">{m.name}</h3>
                      <p className="text-sm text-muted-foreground">{m.role}</p>
                    </div>
                  </div>
                  <PhotoForm
                    action={saveRoleModelPhotoAction.bind(null, m.id)}
                    initial={(photo && previews.get(photo)) || null}
                  />
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
