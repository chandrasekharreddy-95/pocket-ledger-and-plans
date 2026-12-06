import { useState, type FormEvent } from "react";
import {
  Wallet,
  Target,
  PiggyBank,
  Check,
  Pencil,
  ShieldCheck,
  Sun,
  Moon,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useFinance, useMoney } from "./store";
import { totals, goalProgress, budgetStatus, categories } from "@/lib/finance";
import { BudgetOverview, MonthPicker, currentMonth } from "./dashboard";
import { AccountSettings } from "./account";
export function BudgetPage() {
  const { settings, updateSettings, transactions } = useFinance();
  const money = useMoney();
  const [month, setMonth] = useState(currentMonth);
  const [editing, setEditing] = useState(false);
  const spent = totals(transactions.filter((t) => t.date.startsWith(month))).expenses;
  const status = budgetStatus(spent, settings.budget);
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">MAKE EVERY RUPEE COUNT</p>
          <h1>A little plan, more peace of mind.</h1>
          <p>Your monthly spending, on your terms.</p>
        </div>
        <MonthPicker month={month} setMonth={setMonth} />
      </div>
      <div className="planning-grid">
        <section className="panel planning-main">
          <div className="section-heading">
            <h2>
              <Wallet size={20} />
              Monthly budget
            </h2>
            <Button variant="outline" onClick={() => setEditing(true)}>
              <Pencil />
              Edit budget
            </Button>
          </div>
          <div className="planning-body">
            <span className="big-label">Monthly allowance</span>
            <h2 className="big-number">{money(settings.budget)}</h2>
            <BudgetOverview month={month} />
          </div>
          <div className="planning-summary">
            <div>
              <span>Spent so far</span>
              <b>{money(spent)}</b>
            </div>
            <div>
              <span>Remaining budget</span>
              <b className={status.remaining < 0 ? "text-destructive" : "text-success"}>
                {money(status.remaining)}
              </b>
            </div>
          </div>
        </section>
        <section className="planning-note">
          <span className="large-icon">
            <ShieldCheck size={30} />
          </span>
          <h2>
            {status.status === "healthy"
              ? "You’re in a good place."
              : status.status === "approaching"
                ? "Time to slow down a little."
                : "Let’s get back on track."}
          </h2>
          <p>
            {status.status === "healthy"
              ? "There’s room for the essentials and a little joy. Keep going."
              : status.status === "approaching"
                ? "You’ve spent at least 80% of your budget. A few mindful choices can help stretch the rest."
                : "Your spending is above your budget. Review your transactions and adjust your plan."}
          </p>
          <small>This budget applies to each calendar month.</small>
        </section>
      </div>
      <section className="panel mt-6">
        <div className="section-heading">
          <h2>Your monthly spending</h2>
        </div>
        <div className="report-list">
          {categories.map((category) => {
            const amount = transactions
              .filter(
                (t) => t.date.startsWith(month) && t.type === "expense" && t.category === category,
              )
              .reduce((s, t) => s + t.amount, 0);
            return (
              <div key={category}>
                <span className={`legend-dot ${category.toLowerCase()}`} />
                <b>{category}</b>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${Math.min(100, (amount / settings.budget) * 100)}%` }}
                  />
                </div>
                <span>{money(amount)}</span>
              </div>
            );
          })}
        </div>
      </section>
      <Dialog open={editing} onOpenChange={setEditing}>
        <DialogContent>
          <DialogTitle>Set your monthly budget</DialogTitle>
          <DialogDescription>A realistic limit for the month ahead.</DialogDescription>
          <form
            className="transaction-form"
            onSubmit={(e) => {
              e.preventDefault();
              const amount = Number(new FormData(e.currentTarget).get("budget"));
              if (amount > 0 && Number.isFinite(amount)) {
                updateSettings({ budget: amount });
                setEditing(false);
              }
            }}
          >
            <label>
              Monthly budget
              <Input
                type="number"
                name="budget"
                min="0.01"
                step="0.01"
                required
                defaultValue={settings.budget}
              />
            </label>
            <Button type="submit">Save budget</Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
export function SavingsPage() {
  const { settings, updateSettings, transactions } = useFinance();
  const money = useMoney();
  const [editing, setEditing] = useState(false);
  const savings = totals(transactions).savings;
  const progress = goalProgress(savings, settings.goal);
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">DREAM IT. SAVE FOR IT.</p>
          <h1>Your future starts with a little saving.</h1>
          <p>Small contributions. Something worth looking forward to.</p>
        </div>
        <Button onClick={() => setEditing(true)}>
          <Pencil />
          Edit savings goal
        </Button>
      </div>
      <div className="planning-grid">
        <section className="panel planning-main">
          <div className="section-heading">
            <h2>
              <Target size={20} />
              {settings.goalName}
            </h2>
            <span className="health-pill healthy">
              {progress.percent === 100 ? "Goal reached" : "In progress"}
            </span>
          </div>
          <div className="planning-body">
            <span className="big-label">Accumulated savings</span>
            <h2 className="big-number text-primary">{money(savings)}</h2>
            <p className="text-muted-foreground mb-8">towards your {money(settings.goal)} goal</p>
            <div className="progress-track goal-track">
              <div className="progress-fill" style={{ width: `${progress.percent}%` }} />
            </div>
            <div className="progress-labels">
              <span>{Math.round(progress.percent)}% of your goal</span>
              <b>{money(progress.remaining)} to go</b>
            </div>
          </div>
          <div className="planning-summary">
            <div>
              <span>Goal amount</span>
              <b>{money(settings.goal)}</b>
            </div>
            <div>
              <span>Amount remaining</span>
              <b>{money(progress.remaining)}</b>
            </div>
          </div>
        </section>
        <section className="planning-note savings-note">
          <span className="large-icon">
            <PiggyBank size={32} />
          </span>
          <h2>
            {progress.percent === 100 ? "You made it!" : "Make space for your next big thing."}
          </h2>
          <p>
            Your savings reflect your total income minus total expenses. Every mindful choice brings
            your goal a little closer.
          </p>
          <small>Savings never fall below zero. Your balance shows any shortfall.</small>
        </section>
      </div>
      <Dialog open={editing} onOpenChange={setEditing}>
        <DialogContent>
          <DialogTitle>What are you saving for?</DialogTitle>
          <DialogDescription>Give your next goal a name and an amount.</DialogDescription>
          <form
            className="transaction-form"
            onSubmit={(e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              const goal = Number(data.get("goal"));
              const goalName = String(data.get("name") ?? "").trim();
              if (goal > 0 && Number.isFinite(goal) && goalName) {
                updateSettings({ goal, goalName });
                setEditing(false);
              }
            }}
          >
            <label>
              Goal name
              <Input name="name" required maxLength={80} defaultValue={settings.goalName} />
            </label>
            <label>
              Goal amount
              <Input
                name="goal"
                type="number"
                required
                min="0.01"
                step="0.01"
                defaultValue={settings.goal}
              />
            </label>
            <Button type="submit">Save goal</Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
export function SettingsPage() {
  const { settings, updateSettings, clear, user } = useFinance();
  const [saved, setSaved] = useState(false);
  const [confirm, setConfirm] = useState(false);
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const currency = data.get("currency");
    if (currency !== "INR" && currency !== "USD" && currency !== "EUR") return;
    updateSettings({
      name: String(data.get("name")).trim(),
      email: String(data.get("email")),
      currency,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">MAKE YOURSELF AT HOME</p>
          <h1>Settings</h1>
          <p>A few little things to make SpendWise yours.</p>
        </div>
      </div>
      <AccountSettings />
      <div className="settings-layout">
        <form key={JSON.stringify(settings)} className="panel" onSubmit={submit}>
          <div className="section-heading">
            <div>
              <h2>Personal profile</h2>
              <p>Your account details and preferences</p>
            </div>
            <span className="avatar large-avatar">
              {settings.name.slice(0, 1).toUpperCase() || "S"}
            </span>
          </div>
          <div className="settings-body transaction-form">
            <label>
              Your name
              <Input name="name" required maxLength={60} defaultValue={settings.name} />
            </label>
            <label>
              Email address
              <Input
                name="email"
                type="email"
                defaultValue={settings.email}
                placeholder="you@college.edu"
              />
            </label>
            <label>
              Display currency
              <select name="currency" defaultValue={settings.currency}>
                <option value="INR">Indian Rupee (₹)</option>
                <option value="USD">US Dollar ($)</option>
                <option value="EUR">Euro (€)</option>
              </select>
            </label>
            <small className="text-muted-foreground">
              Changes the currency symbol only; amounts are not converted.
            </small>
            <Button type="submit" className="self-start">
              {saved ? (
                <>
                  <Check />
                  Saved
                </>
              ) : (
                "Save changes"
              )}
            </Button>
          </div>
        </form>
        <div className="flex flex-col gap-6">
          <section className="panel">
            <div className="section-heading">
              <div>
                <h2>Appearance</h2>
                <p>A comfortable view, day or night</p>
              </div>
            </div>
            <div className="settings-body">
              <div className="theme-options">
                <Button
                  variant="outline"
                  className={settings.theme === "light" ? "selected" : ""}
                  onClick={() => updateSettings({ theme: "light" })}
                >
                  <Sun size={22} />
                  Light{settings.theme === "light" && <Check size={16} />}
                </Button>
                <Button
                  variant="outline"
                  className={settings.theme === "dark" ? "selected" : ""}
                  onClick={() => updateSettings({ theme: "dark" })}
                >
                  <Moon size={22} />
                  Dark{settings.theme === "dark" && <Check size={16} />}
                </Button>
              </div>
            </div>
          </section>
          <section className="panel">
            <div className="section-heading">
              <div>
                <h2>Start fresh</h2>
                <p>
                  {user ? "Changes sync to all your devices" : "Your data stays on this device"}
                </p>
              </div>
            </div>
            <div className="settings-body">
              <p className="text-muted-foreground text-sm mb-5">
                Remove all transaction history. Your profile, budget and savings goal will be kept.
              </p>
              <Button
                variant="outline"
                className="text-destructive"
                onClick={() => setConfirm(true)}
              >
                <Trash2 />
                Clear transaction data
              </Button>
            </div>
          </section>
        </div>
      </div>
      <Dialog open={confirm} onOpenChange={setConfirm}>
        <DialogContent>
          <DialogTitle>Clear all transactions?</DialogTitle>
          <DialogDescription>
            {user
              ? "This permanently removes all transactions from this account and all synced devices. Your local-only workspace is not affected."
              : "This permanently removes all your local-only transactions from this device."}{" "}
            This cannot be undone.
          </DialogDescription>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setConfirm(false)}>
              Keep my data
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                clear();
                setConfirm(false);
              }}
            >
              Clear all transactions
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
