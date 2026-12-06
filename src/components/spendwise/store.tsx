import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import {
  defaults,
  seedTransactions,
  settingsSchema,
  transactionSchema,
  type Transaction,
  type Settings,
} from "@/lib/finance";
import { z } from "zod";
const schema = z.object({ transactions: z.array(transactionSchema), settings: settingsSchema });
interface Store {
  transactions: Transaction[];
  settings: Settings;
  ready: boolean;
  save: (t: Transaction) => void;
  remove: (id: string) => void;
  updateSettings: (s: Partial<Settings>) => void;
  clear: () => void;
  storageError: string;
}
const Context = createContext<Store | null>(null);
export function FinanceProvider({ children }: { children: ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>(seedTransactions);
  const [settings, setSettings] = useState<Settings>(defaults);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState("");
  useEffect(() => {
    try {
      const raw = localStorage.getItem("spendwise-v1");
      if (raw) {
        const data = schema.parse(JSON.parse(raw));
        setTransactions(data.transactions);
        setSettings(data.settings);
      }
    } catch {
      setStorageError("Saved data could not be read. Sample transactions are shown.");
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem("spendwise-v1", JSON.stringify({ transactions, settings }));
    } catch {
      setStorageError("Your browser could not save changes. Please allow device storage.");
    }
    document.documentElement.classList.toggle("dark", settings.theme === "dark");
  }, [transactions, settings, ready]);
  const save = (t: Transaction) => {
    const valid = transactionSchema.parse(t);
    setTransactions((prev) =>
      prev.some((x) => x.id === t.id)
        ? prev.map((x) => (x.id === t.id ? valid : x))
        : [valid, ...prev],
    );
  };
  return (
    <Context.Provider
      value={{
        transactions,
        settings,
        ready,
        storageError,
        save,
        remove: (id) => setTransactions((prev) => prev.filter((t) => t.id !== id)),
        updateSettings: (s) => setSettings((prev) => settingsSchema.parse({ ...prev, ...s })),
        clear: () => setTransactions([]),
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
