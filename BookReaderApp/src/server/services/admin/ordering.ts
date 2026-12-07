import "server-only";
import { and, asc, eq, type SQL } from "drizzle-orm";
import type { AnyPgColumn, PgTable } from "drizzle-orm/pg-core";
import type { Tx } from "./audit";

/**
 * Swaps an item with its neighbour inside an ordered group (sections of a
 * content, steps of a track, tracks of a kind). Positions are unique per
 * group, so the swap parks one row on a free negative slot first.
 * Returns false when the item is already at that end.
 */
export async function moveInGroup(
  tx: Tx,
  table: PgTable & { id: AnyPgColumn; position: AnyPgColumn },
  group: SQL,
  id: string,
  direction: "up" | "down",
) {
  const rows = (await tx
    .select({ id: table.id, position: table.position })
    .from(table)
    .where(group)
    .orderBy(asc(table.position))) as { id: string; position: number }[];
  const i = rows.findIndex((r) => r.id === id);
  const j = direction === "up" ? i - 1 : i + 1;
  if (i < 0 || j < 0 || j >= rows.length) return false;
  const a = rows[i]!;
  const b = rows[j]!;

  await tx
    .update(table)
    .set({ position: -1_000_000 } as never)
    .where(and(group, eq(table.id, a.id)));
  await tx
    .update(table)
    .set({ position: a.position } as never)
    .where(and(group, eq(table.id, b.id)));
  await tx
    .update(table)
    .set({ position: b.position } as never)
    .where(and(group, eq(table.id, a.id)));
  return true;
}
