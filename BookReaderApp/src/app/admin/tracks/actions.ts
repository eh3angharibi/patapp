"use server";

import type { Route } from "next";
import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { fieldErrors, stepNoteInput, trackInput } from "@/lib/admin-schemas";
import { toFormState, type FormState } from "@/server/admin/action-state";
import { requireAdmin } from "@/server/auth/session";
import { db } from "@/server/db";
import * as svc from "@/server/services/admin/tracks";

const uuid = z.uuid();
function ids(...values: unknown[]) {
  for (const v of values) if (!uuid.safeParse(v).success) notFound();
}
const editPath = (id: string) => `/admin/tracks/${id}` as Route;
const dir = (d: string) => (d === "up" ? "up" : "down");

function readTrack(formData: FormData) {
  return trackInput.safeParse({
    coverMediaId: formData.get("coverMediaId") ?? "",
    kind: formData.get("kind"),
    title: formData.get("title") ?? "",
    slug: formData.get("slug") ?? "",
    tagline: formData.get("tagline") ?? "",
    description: formData.get("description") ?? "",
    icon: formData.get("icon"),
    tone: formData.get("tone"),
  });
}

export async function createTrackAction(_: FormState, formData: FormData): Promise<FormState> {
  const { user } = await requireAdmin();
  const parsed = readTrack(formData);
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  let id: string;
  try {
    id = await svc.createTrack(db, user.id, parsed.data);
  } catch (err) {
    return toFormState(err);
  }
  redirect(editPath(id));
}

export async function updateTrackAction(
  id: string,
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  ids(id);
  const { user } = await requireAdmin();
  const parsed = readTrack(formData);
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  try {
    await svc.updateTrack(db, user.id, id, parsed.data);
  } catch (err) {
    return toFormState(err);
  }
  revalidatePath(editPath(id));
  return { ok: true };
}

export async function setTrackStatusAction(id: string, status: string): Promise<FormState> {
  ids(id);
  const { user } = await requireAdmin();
  try {
    await svc.setTrackStatus(db, user.id, id, status === "published" ? "published" : "draft");
  } catch (err) {
    return toFormState(err);
  }
  revalidatePath(editPath(id));
  return { ok: true };
}

export async function deleteTrackAction(id: string): Promise<FormState> {
  ids(id);
  const { user } = await requireAdmin();
  try {
    await svc.deleteTrack(db, user.id, id);
  } catch (err) {
    return toFormState(err);
  }
  redirect("/admin/tracks");
}

export async function moveTrackAction(id: string, direction: string): Promise<FormState> {
  ids(id);
  const { user } = await requireAdmin();
  try {
    await svc.moveTrack(db, user.id, id, dir(direction));
  } catch (err) {
    return toFormState(err);
  }
  revalidatePath("/admin/tracks");
  return { ok: true };
}

export async function addStepAction(
  trackId: string,
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  ids(trackId);
  const { user } = await requireAdmin();
  const contentId = formData.get("contentId");
  if (!uuid.safeParse(contentId).success) return { errors: { contentId: "یک محتوا انتخاب کنید" } };
  const note = stepNoteInput.safeParse(formData.get("note") ?? "");
  if (!note.success) return { errors: { note: note.error.issues[0]!.message } };
  try {
    await svc.addStep(db, user.id, trackId, contentId as string, note.data);
  } catch (err) {
    return toFormState(err);
  }
  revalidatePath(editPath(trackId));
  return { ok: true };
}

export async function updateStepNoteAction(
  trackId: string,
  stepId: string,
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  ids(trackId, stepId);
  const { user } = await requireAdmin();
  const note = stepNoteInput.safeParse(formData.get("note") ?? "");
  if (!note.success) return { message: note.error.issues[0]!.message };
  try {
    await svc.updateStepNote(db, user.id, trackId, stepId, note.data);
  } catch (err) {
    return toFormState(err);
  }
  revalidatePath(editPath(trackId));
  return { ok: true };
}

export async function moveStepAction(
  trackId: string,
  stepId: string,
  direction: string,
): Promise<FormState> {
  ids(trackId, stepId);
  const { user } = await requireAdmin();
  try {
    await svc.moveStep(db, user.id, trackId, stepId, dir(direction));
  } catch (err) {
    return toFormState(err);
  }
  revalidatePath(editPath(trackId));
  return { ok: true };
}

export async function removeStepAction(trackId: string, stepId: string): Promise<FormState> {
  ids(trackId, stepId);
  const { user } = await requireAdmin();
  try {
    await svc.removeStep(db, user.id, trackId, stepId);
  } catch (err) {
    return toFormState(err);
  }
  revalidatePath(editPath(trackId));
  return { ok: true };
}
