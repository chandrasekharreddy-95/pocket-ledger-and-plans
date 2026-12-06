import { z } from "zod";
import { defaults, settingsSchema, transactionSchema } from "./finance";

export const snapshotSchema = z.object({
  transactions: z.array(transactionSchema),
  settings: settingsSchema,
});
export type Snapshot = z.infer<typeof snapshotSchema>;
export const cacheSchema = z.object({
  current: snapshotSchema,
  base: snapshotSchema,
  version: z.number().int().nonnegative(),
});
export function emptySnapshot(): Snapshot {
  return { transactions: [], settings: { ...defaults } };
}
export function sameSnapshot(a: unknown, b: unknown) {
  return JSON.stringify(a) === JSON.stringify(b);
}
// Apply only local changes to the latest remote state; deleted rows stay deleted.
export function mergeSnapshots(base: Snapshot, local: Snapshot, remote: Snapshot): Snapshot {
  const result = new Map(remote.transactions.map((t) => [t.id, t]));
  const before = new Map(base.transactions.map((t) => [t.id, t]));
  const after = new Map(local.transactions.map((t) => [t.id, t]));
  for (const id of before.keys()) if (!after.has(id)) result.delete(id);
  for (const [id, t] of after) if (!sameSnapshot(before.get(id), t)) result.set(id, t);
  const settings = { ...remote.settings };
  for (const key of Object.keys(local.settings) as (keyof Snapshot["settings"])[]) {
    if (local.settings[key] !== base.settings[key])
      Object.assign(settings, { [key]: local.settings[key] });
  }
  return snapshotSchema.parse({ transactions: [...result.values()], settings });
}
export function storageKey(userId: string | null) {
  return userId ? `spendwise-cloud-${userId}` : "spendwise-v1";
}
export function importTransactions(local: Snapshot, cloud: Snapshot): Snapshot {
  const rows = new Map(cloud.transactions.map((t) => [t.id, t]));
  for (const t of local.transactions) if (!rows.has(t.id)) rows.set(t.id, t);
  return { transactions: [...rows.values()], settings: { ...local.settings } };
}
