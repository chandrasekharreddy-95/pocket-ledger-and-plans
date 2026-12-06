import { useState, type FormEvent } from "react";
import {
  Plus,
  ArrowDownLeft,
  ArrowUpRight,
  Utensils,
  TrainFront,
  ShoppingBag,
  GraduationCap,
  Clapperboard,
  Receipt,
  CircleDollarSign,
  Pencil,
  Trash2,
  Search,
  ArrowUpDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { categories, type Transaction } from "@/lib/finance";
import { useFinance, useMoney } from "./store";
export const categoryIcons = {
  Food: Utensils,
  Travel: TrainFront,
  Shopping: ShoppingBag,
  Education: GraduationCap,
  Entertainment: Clapperboard,
  Bills: Receipt,
  Other: CircleDollarSign,
};
export function TransactionForm({
  transaction,
  onDone,
}: {
  transaction?: Transaction;
  onDone: () => void;
}) {
  const { save } = useFinance();
  const [type, setType] = useState<Transaction["type"]>(transaction?.type ?? "expense");
  const [error, setError] = useState("");
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const amount = Number(data.get("amount"));
    const title = String(data.get("title") ?? "").trim();
    const category = categories.find((c) => c === data.get("category"));
    const date = String(data.get("date") ?? "");
    if (!title || !Number.isFinite(amount) || amount <= 0 || !category || !date) {
      setError("Please enter a title, a valid positive amount, category and date.");
      return;
    }
    save({
      id: transaction?.id ?? crypto.randomUUID(),
      title,
      amount,
      type,
      category,
      date,
      description: String(data.get("description") ?? ""),
    });
    onDone();
  }
  return (
    <form onSubmit={submit} className="transaction-form">
      <div className="type-switch">
        <Button
          type="button"
          variant="ghost"
          className={type === "expense" ? "selected" : ""}
          onClick={() => setType("expense")}
        >
          <ArrowUpRight />
          Expense
        </Button>
        <Button
          type="button"
          variant="ghost"
          className={type === "income" ? "selected" : ""}
          onClick={() => setType("income")}
        >
          <ArrowDownLeft />
          Income
        </Button>
      </div>
      <label>
        Transaction title
        <Input
          name="title"
          defaultValue={transaction?.title}
          required
          maxLength={120}
          placeholder="e.g. Lunch with friends"
        />
      </label>
      <div className="form-grid">
        <label>
          Amount
          <Input
            name="amount"
            type="number"
            min="0.01"
            step="0.01"
            required
            defaultValue={transaction?.amount}
            placeholder="0.00"
          />
        </label>
        <label>
          Category
          <select name="category" defaultValue={transaction?.category ?? "Food"}>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
      </div>
      <label>
        Date
        <Input
          type="date"
          name="date"
          required
          defaultValue={transaction?.date ?? new Date().toLocaleDateString("en-CA")}
        />
      </label>
      <label>
        Description <span className="text-muted-foreground">(optional)</span>
        <textarea
          name="description"
          defaultValue={transaction?.description}
          placeholder="Add a little context…"
          rows={3}
        />
      </label>
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" className="w-full" size="lg">
        <Plus />
        {transaction ? "Save changes" : "Add transaction"}
      </Button>
    </form>
  );
}
export function AddTransactionButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus />
        Add transaction
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogTitle>Add transaction</DialogTitle>
          <DialogDescription>A little clarity for your everyday spending.</DialogDescription>
          <TransactionForm onDone={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
    </>
  );
}
export function TransactionTable({
  transactions,
  editable = false,
}: {
  transactions: Transaction[];
  editable?: boolean;
}) {
  const money = useMoney();
  const { remove } = useFinance();
  const [editing, setEditing] = useState<Transaction>();
  const [deleting, setDeleting] = useState<Transaction>();
  return (
    <>
      <div className="table-scroll">
        <table className="transaction-table">
          <thead>
            <tr>
              <th>TRANSACTION</th>
              <th>CATEGORY</th>
              <th>DATE</th>
              <th>AMOUNT</th>
              {editable && (
                <th>
                  <span className="sr-only">Actions</span>
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {transactions.map((t) => {
              const Icon = t.type === "income" ? ArrowDownLeft : categoryIcons[t.category];
              return (
                <tr key={t.id}>
                  <td>
                    <div className="transaction-name">
                      <span
                        className={`category-icon ${t.type === "income" ? "income" : t.category.toLowerCase()}`}
                      >
                        <Icon size={18} />
                      </span>
                      <div>
                        <b>{t.title}</b>
                        <small>
                          {t.type === "income" ? "Income" : "Expense"}
                          {t.description && ` · ${t.description}`}
                        </small>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={`category-pill ${t.category.toLowerCase()}`}>
                      {t.category}
                    </span>
                  </td>
                  <td>
                    {new Date(`${t.date}T12:00:00`).toLocaleDateString("en-GB", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>
                  <td className={`amount ${t.type === "income" ? "positive" : ""}`}>
                    {t.type === "income" ? "+" : "−"}
                    {money(t.amount)}
                  </td>
                  {editable && (
                    <td>
                      <div className="flex justify-end">
                        <Button
                          variant="ghost"
                          size="icon"
                          title={`Edit ${t.title}`}
                          aria-label={`Edit ${t.title}`}
                          onClick={() => setEditing(t)}
                        >
                          <Pencil />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          title={`Delete ${t.title}`}
                          aria-label={`Delete ${t.title}`}
                          onClick={() => setDeleting(t)}
                        >
                          <Trash2 />
                        </Button>
                      </div>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
        {transactions.length === 0 && (
          <div className="empty-state">
            <Receipt size={32} />
            <h3>No transactions yet</h3>
            <p>A fresh start. Add your first income or expense.</p>
          </div>
        )}
      </div>
      <Dialog
        open={!!editing}
        onOpenChange={(open) => {
          if (!open) setEditing(undefined);
        }}
      >
        <DialogContent>
          <DialogTitle>Edit transaction</DialogTitle>
          <DialogDescription>Keep your records up to date.</DialogDescription>
          {editing && (
            <TransactionForm transaction={editing} onDone={() => setEditing(undefined)} />
          )}
        </DialogContent>
      </Dialog>
      <Dialog
        open={!!deleting}
        onOpenChange={(open) => {
          if (!open) setDeleting(undefined);
        }}
      >
        <DialogContent>
          <DialogTitle>Delete transaction?</DialogTitle>
          <DialogDescription>“{deleting?.title}” will be permanently removed.</DialogDescription>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDeleting(undefined)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (deleting) remove(deleting.id);
                setDeleting(undefined);
              }}
            >
              Delete transaction
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
export function TransactionsPage() {
  const { transactions } = useFinance();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [type, setType] = useState("all");
  const [sort, setSort] = useState("date-desc");
  const filtered = transactions
    .filter(
      (t) =>
        (t.title + " " + t.description).toLowerCase().includes(search.toLowerCase()) &&
        (category === "all" || t.category === category) &&
        (type === "all" || t.type === type),
    )
    .sort((a, b) =>
      sort === "amount-desc"
        ? b.amount - a.amount
        : sort === "amount-asc"
          ? a.amount - b.amount
          : sort === "date-asc"
            ? a.date.localeCompare(b.date)
            : b.date.localeCompare(a.date),
    );
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">YOUR EVERYDAY MONEY</p>
          <h1>Transactions</h1>
          <p>Every little expense. All in one place.</p>
        </div>
        <AddTransactionButton />
      </div>
      <section className="panel">
        <div className="filter-toolbar">
          <div className="search-field">
            <Search size={17} />
            <Input
              aria-label="Search transactions"
              placeholder="Search transactions…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            aria-label="Filter category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="all">All categories</option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <select aria-label="Filter type" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="all">All types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
          <div className="sort-field">
            <ArrowUpDown size={16} />
            <select
              aria-label="Sort transactions"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="date-desc">Newest first</option>
              <option value="date-asc">Oldest first</option>
              <option value="amount-desc">Amount: high to low</option>
              <option value="amount-asc">Amount: low to high</option>
            </select>
          </div>
        </div>
        <TransactionTable transactions={filtered} editable />
        <div className="table-footer">
          {filtered.length} of {transactions.length} transactions
        </div>
      </section>
    </>
  );
}
