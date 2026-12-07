"use server";

import type { Route } from "next";
import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { contentInput, fieldErrors, sectionInput } from "@/lib/admin-schemas";
import { toFormState, type FormState } from "@/server/admin/action-state";
import { requireAdmin } from "@/server/auth/session";
import { db } from "@/server/db";
import * as svc from "@/server/services/admin/contents";

const uuid = z.uuid();
function ids(...values: string[]) {
  for (const v of values) if (!uuid.safeParse(v).success) notFound();
}
const editPath = (id: string) => `/admin/contents/${id}` as Route;

function readContent(formData: FormData) {
  return contentInput.safeParse({
    kind: formData.get("kind"),
    title: formData.get("title") ?? "",
    slug: formData.get("slug") ?? "",
    subtitle: formData.get("subtitle") ?? "",
    author: formData.get("author") ?? "",
    excerpt: formData.get("excerpt") ?? "",
    level: formData.get("level"),
    coverMediaId: formData.get("coverMediaId") ?? "",
  });
}

export async function createContentAction(_: FormState, formData: FormData): Promise<FormState> {
  const { user } = await requireAdmin();
  const parsed = readContent(formData);
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  let id: string;
  try {
    id = await svc.createContent(db, user.id, parsed.data);
  } catch (err) {
    return toFormState(err);
  }
  redirect(editPath(id));
}

export async function updateContentAction(
  id: string,
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  ids(id);
  const { user } = await requireAdmin();
  const parsed = readContent(formData);
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  try {
    await svc.updateContent(db, user.id, id, parsed.data);
  } catch (err) {
    return toFormState(err);
  }
  revalidatePath(editPath(id));
  return { ok: true, message: undefined };
}

export async function setContentStatusAction(
  id: string,
  status: "draft" | "published",
): Promise<FormState> {
  ids(id);
  const { user } = await requireAdmin();
  try {
    await svc.setContentStatus(db, user.id, id, status === "published" ? "published" : "draft");
  } catch (err) {
    return toFormState(err);
  }
  revalidatePath(editPath(id));
  return { ok: true };
}

export async function deleteContentAction(id: string): Promise<FormState> {
  ids(id);
  const { user } = await requireAdmin();
  try {
    await svc.deleteContent(db, user.id, id);
  } catch (err) {
    return toFormState(err);
  }
  redirect("/admin/contents");
}

export async function addSectionAction(contentId: string): Promise<FormState> {
  ids(contentId);
  const { user } = await requireAdmin();
  let sectionId: string;
  try {
    sectionId = await svc.addSection(db, user.id, contentId, "بخش تازه");
  } catch (err) {
    return toFormState(err);
  }
  redirect(`/admin/contents/${contentId}/sections/${sectionId}` as Route);
}

export async function moveSectionAction(
  contentId: string,
  sectionId: string,
  direction: "up" | "down",
): Promise<FormState> {
  ids(contentId, sectionId);
  const { user } = await requireAdmin();
  try {
    await svc.moveSection(db, user.id, contentId, sectionId, direction === "up" ? "up" : "down");
  } catch (err) {
    return toFormState(err);
  }
  revalidatePath(editPath(contentId));
  return { ok: true };
}

export async function deleteSectionAction(
  contentId: string,
  sectionId: string,
): Promise<FormState> {
  ids(contentId, sectionId);
  const { user } = await requireAdmin();
  try {
    await svc.deleteSection(db, user.id, contentId, sectionId);
  } catch (err) {
    return toFormState(err);
  }
  revalidatePath(editPath(contentId));
  return { ok: true };
}

export async function saveSectionAction(
  contentId: string,
  sectionId: string,
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  ids(contentId, sectionId);
  const { user } = await requireAdmin();
  const parsed = sectionInput.safeParse({
    title: formData.get("title") ?? "",
    body: formData.get("body") ?? "",
    imageMediaId: formData.get("imageMediaId") ?? "",
    imageAlt: formData.get("imageAlt") ?? "",
    imageCaption: formData.get("imageCaption") ?? "",
    audioMediaId: formData.get("audioMediaId") ?? "",
    audioTitle: formData.get("audioTitle") ?? "",
  });
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  let body: unknown;
  try {
    body = JSON.parse(parsed.data.body);
  } catch {
    return { errors: { body: "متن قابل خواندن نیست؛ صفحه را تازه کنید" } };
  }
  try {
    await svc.updateSection(db, user.id, contentId, sectionId, {
      title: parsed.data.title,
      body,
      media: parsed.data,
    });
  } catch (err) {
    return toFormState(err);
  }
  revalidatePath(editPath(contentId));
  return { ok: true };
}
