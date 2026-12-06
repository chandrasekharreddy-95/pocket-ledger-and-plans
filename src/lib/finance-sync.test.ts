import { describe, expect, it } from "vitest";
import {
  emptySnapshot,
  mergeSnapshots,
  storageKey,
  importTransactions,
  cacheSchema,
} from "./finance-sync";
import { seedTransactions } from "./finance";

describe("Optional cloud sync", () => {
  it("keeps local-only and each account in separate storage", () => {
    expect(storageKey(null)).toBe("spendwise-v1");
    expect(storageKey("alice")).not.toBe(storageKey(null));
    expect(storageKey("alice")).not.toBe(storageKey("bob"));
  });
  it("starts new accounts without uploading local sample spending", () => {
    expect(emptySnapshot().transactions).toHaveLength(0);
  });
  it("preserves unrelated additions from two devices", () => {
    const rows = seedTransactions();
    const a = rows[0];
    const b = rows[1];
    if (!a || !b) throw new Error("Missing fixtures");
    const base = emptySnapshot();
    expect(
      mergeSnapshots(
        base,
        { ...base, transactions: [a] },
        { ...base, transactions: [b] },
      ).transactions.map((t) => t.id),
    ).toEqual([b.id, a.id]);
  });
  it("does not resurrect a remote deletion when local row was unchanged", () => {
    const base = { ...emptySnapshot(), transactions: seedTransactions() };
    expect(mergeSnapshots(base, base, emptySnapshot()).transactions).toEqual([]);
  });
  it("propagates local deletion without dropping remote additions", () => {
    const row = seedTransactions()[0];
    if (!row) throw new Error("Missing fixture");
    const base = { ...emptySnapshot(), transactions: [row] };
    const remote = { ...base, transactions: [row, { ...row, id: "new", amount: 123 }] };
    expect(mergeSnapshots(base, emptySnapshot(), remote).transactions.map((t) => t.id)).toEqual([
      "new",
    ]);
  });
  it("syncs profile changes and preserves other device preferences", () => {
    const base = emptySnapshot();
    const local = {
      ...base,
      settings: { ...base.settings, name: "Chandra", email: "chandra@example.com" },
    };
    const remote = { ...base, settings: { ...base.settings, budget: 20000 } };
    expect(mergeSnapshots(base, local, remote).settings).toMatchObject({
      name: "Chandra",
      email: "chandra@example.com",
      budget: 20000,
    });
  });
  it("explicit import deduplicates transaction IDs and includes the local profile", () => {
    const local = {
      ...emptySnapshot(),
      transactions: seedTransactions(),
      settings: { ...emptySnapshot().settings, name: "Chandra" },
    };
    const merged = importTransactions(local, local);
    expect(merged.transactions).toHaveLength(13);
    expect(merged.settings.name).toBe("Chandra");
  });
  it("validates persisted pending edits and sync version", () => {
    expect(
      cacheSchema.safeParse({ current: emptySnapshot(), base: emptySnapshot(), version: -1 })
        .success,
    ).toBe(false);
  });
});
