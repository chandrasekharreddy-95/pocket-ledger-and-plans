import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import {
  snapshotSchema,
  cacheSchema,
  emptySnapshot,
  mergeSnapshots,
  sameSnapshot,
  storageKey,
  importTransactions,
  type Snapshot,
} from "@/lib/finance-sync";
import {
  defaults,
  seedTransactions,
  settingsSchema,
  transactionSchema,
  type Transaction,
  type Settings,
} from "@/lib/finance";
interface Store {
  transactions: Transaction[];
  settings: Settings;
  ready: boolean;
  save: (t: Transaction) => void;
  remove: (id: string) => void;
  updateSettings: (s: Partial<Settings>) => void;
  clear: () => void;
  storageError: string;
  user: User | null;
  syncStatus: string;
  syncError: string;
  syncNow: () => Promise<void>;
  signOut: () => Promise<void>;
  importLocal: () => void;
}
const Context = createContext<Store | null>(null);
export function FinanceProvider({ children }: { children: ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>(seedTransactions);
  const [settings, setSettings] = useState<Settings>(defaults);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState("");
  const [user, setUser] = useState<User | null>(null);
  const [syncStatus, setSyncStatus] = useState("Local only");
  const [syncError, setSyncError] = useState("");
  const router = useRouter();
  const queryClient = useQueryClient();
  const account = useRef<string | null>(null);
  const current = useRef<Snapshot>({ transactions, settings });
  const base = useRef<Snapshot>(emptySnapshot());
  const version = useRef(0);
  const busy = useRef(false);
  const generation = useRef(0);
  const initialized = useRef(false);
  const persist = () => {
    try {
      localStorage.setItem(
        storageKey(account.current),
        JSON.stringify(
          account.current
            ? { current: current.current, base: base.current, version: version.current }
            : current.current,
        ),
      );
      setStorageError("");
    } catch {
      setStorageError("Your browser could not save changes. Please allow device storage.");
    }
  };
  const show = (snapshot: Snapshot) => {
    current.current = snapshot;
    setTransactions(snapshot.transactions);
    setSettings(snapshot.settings);
  };
  const syncNow = async () => {
    const id = account.current;
    if (!id || busy.current || !initialized.current) return;
    const run = generation.current;
    busy.current = true;
    setSyncStatus("Syncing…");
    try {
      for (let attempt = 0; attempt < 5; attempt++) {
        const { data, error } = await supabase
          .from("finance_snapshots")
          .select("snapshot,version")
          .eq("user_id", id)
          .maybeSingle();
        if (error) throw error;
        if (run !== generation.current) return;
        const remote = data ? snapshotSchema.parse(data.snapshot) : emptySnapshot();
        const remoteVersion = data?.version ?? 0;
        const merged = mergeSnapshots(base.current, current.current, remote);
        base.current = remote;
        version.current = remoteVersion;
        show(merged);
        persist();
        if (sameSnapshot(merged, remote)) break;
        const { data: saved, error: writeError } = await supabase.rpc("save_finance_snapshot", {
          payload: merged,
          expected_version: remoteVersion,
        });
        if (writeError) throw writeError;
        if (run !== generation.current) return;
        if (!saved) continue;
        base.current = merged;
        version.current = remoteVersion + 1;
        persist();
        if (sameSnapshot(current.current, merged)) break;
      }
      if (run === generation.current) {
        setSyncError("");
        setSyncStatus(
          sameSnapshot(current.current, base.current) ? "Synced" : "Changes waiting to sync",
        );
      }
    } catch (error) {
      if (run === generation.current) {
        setSyncStatus("Saved on device · sync pending");
        setSyncError(
          error instanceof Error
            ? error.message
            : "Cloud sync is unavailable. Changes will retry when connected.",
        );
      }
    } finally {
      if (run === generation.current) busy.current = false;
    }
  };
  const syncRef = useRef(syncNow);
  syncRef.current = syncNow;
  useEffect(() => {
    let disposed = false;
    if (new URLSearchParams(window.location.hash.slice(1)).get("type") === "recovery")
      sessionStorage.setItem("spendwise-recovery", "true");
    const load = (next: User | null) => {
      if (disposed) return;
      if (initialized.current && account.current === (next?.id ?? null)) {
        setUser(next);
        return;
      }
      generation.current++;
      busy.current = false;
      account.current = next?.id ?? null;
      setUser(next);
      let snapshot: Snapshot = next
        ? emptySnapshot()
        : { transactions: seedTransactions(), settings: { ...defaults } };
      base.current = emptySnapshot();
      version.current = 0;
      try {
        const raw = localStorage.getItem(storageKey(account.current));
        if (raw) {
          if (next) {
            const cached = cacheSchema.parse(JSON.parse(raw));
            snapshot = cached.current;
            base.current = cached.base;
            version.current = cached.version;
          } else snapshot = snapshotSchema.parse(JSON.parse(raw));
        }
      } catch {
        setStorageError("Saved data could not be read. Please retry before making changes.");
      }
      show(snapshot);
      initialized.current = true;
      setReady(true);
      setSyncError("");
      setSyncStatus(next ? "Syncing…" : "Local only");
      if (next) void syncRef.current();
    };
    load(null);
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (
        ![
          "INITIAL_SESSION",
          "SIGNED_IN",
          "SIGNED_OUT",
          "USER_UPDATED",
          "PASSWORD_RECOVERY",
        ].includes(event)
      )
        return;
      // Do not call Auth methods from inside its subscriber.
      setTimeout(() => {
        if (disposed) return;
        load(session?.user ?? null);
        if (event !== "INITIAL_SESSION") {
          void router.invalidate();
          if (event !== "SIGNED_OUT") void queryClient.invalidateQueries();
        }
        if (event === "PASSWORD_RECOVERY") {
          sessionStorage.setItem("spendwise-recovery", "true");
          void router.navigate({ to: "/reset-password" });
        }
      }, 0);
    });
    void supabase.auth.getUser().then(({ data, error }) => {
      if (!disposed && !error) load(data.user);
    });
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") void syncRef.current();
    }, 20000);
    const retry = () => {
      void syncRef.current();
    };
    window.addEventListener("online", retry);
    window.addEventListener("focus", retry);
    return () => {
      disposed = true;
      generation.current++;
      initialized.current = false;
      listener.subscription.unsubscribe();
      clearInterval(interval);
      window.removeEventListener("online", retry);
      window.removeEventListener("focus", retry);
    };
  }, [router, queryClient]);
  useEffect(() => {
    if (!ready) return;
    document.documentElement.classList.toggle("dark", settings.theme === "dark");
  }, [settings.theme, ready]);
  const change = (snapshot: Snapshot) => {
    show(snapshot);
    persist();
    if (account.current) {
      setSyncStatus("Changes waiting to sync");
      void syncRef.current();
    }
  };
  const signOut = async () => {
    await syncNow();
    if (!sameSnapshot(current.current, base.current) && account.current) {
      setSyncError("Some changes have not reached the cloud. Retry sync before signing out.");
      return;
    }
    await queryClient.cancelQueries();
    queryClient.clear();
    const { error } = await supabase.auth.signOut();
    if (error) {
      setSyncError(error.message);
      return;
    }
    // Clear private account data immediately; the subscriber restores the local workspace.
    generation.current++;
    account.current = null;
    initialized.current = false;
    setUser(null);
    show(emptySnapshot());
    await router.navigate({ to: "/auth", replace: true });
  };
  const importLocal = () => {
    if (!account.current) return;
    try {
      const raw = localStorage.getItem("spendwise-v1");
      if (!raw) {
        setSyncError("No local-only data is available to import.");
        return;
      }
      change(importTransactions(snapshotSchema.parse(JSON.parse(raw)), current.current));
    } catch {
      setSyncError("Local data could not be imported. Your cloud data has not changed.");
    }
  };
  const save = (t: Transaction) => {
    const valid = transactionSchema.parse(t);
    const rows = current.current.transactions;
    change({
      ...current.current,
      transactions: rows.some((x) => x.id === t.id)
        ? rows.map((x) => (x.id === t.id ? valid : x))
        : [valid, ...rows],
    });
  };
  return (
    <Context.Provider
      value={{
        transactions,
        settings,
        ready,
        storageError,
        user,
        syncStatus,
        syncError,
        syncNow,
        signOut,
        importLocal,
        save,
        remove: (id) =>
          change({
            ...current.current,
            transactions: current.current.transactions.filter((t) => t.id !== id),
          }),
        updateSettings: (s) =>
          change({
            ...current.current,
            settings: settingsSchema.parse({ ...current.current.settings, ...s }),
          }),
        clear: () => change({ ...current.current, transactions: [] }),
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useFinance() {
  const value = useContext(Context);
  if (!value) throw new Error("FinanceProvider is required");
  return value;
}
export function useMoney() {
  const { settings } = useFinance();
  return (amount: number) =>
    new Intl.NumberFormat(settings.currency === "INR" ? "en-IN" : "en-US", {
      style: "currency",
      currency: settings.currency,
      maximumFractionDigits: 2,
      minimumFractionDigits: 0,
    }).format(amount);
}
