import "server-only";
import { eq } from "drizzle-orm";
import { roleModel } from "@/lib/role-models";
import type { Db } from "@/server/db/client";
import { roleModelPhotos } from "@/server/db/schema";
import { audit } from "./admin/audit";
import { NotFoundError } from "./admin/errors";
import { assertMediaKind } from "./admin/media";

/** Uploaded photo (media id) per role model id. */
export async function getRoleModelPhotos(db: Db): Promise<Record<string, string>> {
  const rows = await db.select().from(roleModelPhotos);
  return Object.fromEntries(rows.map((r) => [r.roleModelId, r.mediaId]));
}

/** Sets or (with null) removes a role model's photo. */
export async function setRoleModelPhoto(
  db: Db,
  actorId: string,
  id: string,
  mediaId: string | null,
) {
  if (!roleModel(id)) throw new NotFoundError();
  await db.transaction(async (tx) => {
    if (mediaId) {
      await assertMediaKind(tx, mediaId, "image", "photo");
      await tx
        .insert(roleModelPhotos)
        .values({ roleModelId: id, mediaId })
        .onConflictDoUpdate({
          target: roleModelPhotos.roleModelId,
          set: { mediaId, updatedAt: new Date() },
        });
    } else {
      await tx.delete(roleModelPhotos).where(eq(roleModelPhotos.roleModelId, id));
    }
    await audit(tx, actorId, "roleModel.photo", { type: "roleModel", id }, { mediaId });
  });
}
