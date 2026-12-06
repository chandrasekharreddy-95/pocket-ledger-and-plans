import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  PiggyBank,
  ArrowRight,
  CalendarDays,
  ChevronDown,
  Info,
  Sparkles,
  Target,
} from "lucide-react";
import type { ChartConfiguration } from "chart.js";
import { Button } from "@/components/ui/button";
import { categories, totals, budgetStatus, goalProgress } from "@/lib/finance";
import { useFinance, useMoney } from "./store";
import { AddTransactionButton, TransactionTable } from "./transactions";
import { FinanceChart } from "./chart";
export const currentMonth = () => new Date().toISOString().slice(0, 7);
export function MonthPicker({ month, setMonth }: { month: string; setMonth: (m: string) => void }) {
  return (
    <label className="month-picker">
      <CalendarDays size={16} />
      <input
        aria-label="Selected month"
        type="month"
        value={month}
        onChange={(e) => {
          if (e.target.value) setMonth(e.target.value);
        }}
      />
      <ChevronDown size={14} />
    </label>
  );
}
export function SpendingChart({
  month,
  comparison = false,
  weekly = false,
}: {
  month: string;
  comparison?: boolean;
  weekly?: boolean;
}) {
  const { transactions, settings } = useFinance();
  const money = useMoney();
  const config = useMemo<ChartConfiguration>(() => {
    const days = new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0).getDate();
    const labels = weekly
      ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
      : Array.from({ length: days }, (_, i) => `${i + 1}`);
    const expense = labels.map(() => 0);
    const income = labels.map(() => 0);
    transactions
      .filter((t) => t.date.startsWith(month))
      .forEach((t) => {
        const i = weekly
          ? (new Date(t.date + "T12:00:00").getDay() + 6) % 7
          : Number(t.date.slice(8)) - 1;
        const target = t.type === "expense" ? expense : income;
        target[i] = (target[i] ?? 0) + t.amount;
      });
    return {
      type: "bar",
      data: {
        labels,
        datasets: [
          {
            label: "Expenses",
            data: expense,
            backgroundColor: "var(--primary)",
            borderRadius: 4,
            maxBarThickness: weekly ? 40 : 18,
          },
          ...(comparison
            ? [
                {
                  label: "Income",
                  data: income,
                  backgroundColor: "var(--chart-income)",
                  borderRadius: 4,
                  maxBarThickness: 40,
                },
              ]
            : []),
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: { label: (ctx) => `${ctx.dataset.label}: ${money(Number(ctx.raw))}` },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            border: { display: false },
            ticks: { maxTicksLimit: weekly ? 7 : 10 },
          },
          y: {
            beginAtZero: true,
            border: { display: false },
            grid: { color: "var(--chart-grid)" },
            ticks: { maxTicksLimit: 5, callback: (value) => money(Number(value)) },
          },
        },
      },
    };
  }, [transactions, month, comparison, weekly, settings.currency]);
  return (
    <TokenChart config={config} label={comparison ? "Income versus expenses" : "Daily expenses"} />
  );
}
// Chart.js expects resolved colors rather than CSS variable references.
function TokenChart({
  config,
  label,
  donut = false,
}: {
  config: ChartConfiguration;
  label: string;
  donut?: boolean;
}) {
  return <FinanceChart config={config} label={label} donut={donut} />;
}
export function CategoryChart({ month }: { month: string }) {
  const { transactions, settings } = useFinance();
  const money = useMoney();
  const spending = categories
    .map((c) => ({
      name: c,
      amount: transactions
        .filter((t) => t.type === "expense" && t.date.startsWith(month) && t.category === c)
        .reduce((s, t) => s + t.amount, 0),
    }))
    .filter((c) => c.amount > 0)
    .sort((a, b) => b.amount - a.amount);
  const total = spending.reduce((s, c) => s + c.amount, 0);
  const config = useMemo<ChartConfiguration>(
    () => ({
      type: "doughnut",
      data: {
        labels: spending.map((c) => c.name),
        datasets: [
          {
            data: spending.map((c) => c.amount),
            backgroundColor: spending.map((c) => `var(--category-${c.name.toLowerCase()})`),
            borderWidth: 4,
            borderColor: "var(--card)",
            hoverOffset: 5,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "77%",
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: (ctx) => `${ctx.label}: ${money(Number(ctx.raw))}` } },
        },
      },
    }),
    [transactions, month, settings.currency],
  );
  return (
    <>
      <div className="donut-wrap">
        <TokenChart config={config} label="Expenses by category" donut />
        <div className="donut-center">
          <small>Total spent</small>
          <b>{money(total)}</b>
        </div>
      </div>
      <div className="category-legend">
        {spending.slice(0, 5).map((c) => (
          <div key={c.name}>
            <span className={`legend-dot ${c.name.toLowerCase()}`} />
            <span>{c.name}</span>
            <b>{money(c.amount)}</b>
            <small>{Math.round((c.amount / total) * 100)}%</small>
          </div>
        ))}
        {!spending.length && (
          <p className="text-muted-foreground text-center">No expenses this month</p>
        )}
      </div>
    </>
  );
}
export function BudgetOverview({ month }: { month: string }) {
  const { transactions, settings } = useFinance();
  const money = useMoney();
  const spent = totals(transactions.filter((t) => t.date.startsWith(month))).expenses;
  const progress = budgetStatus(spent, settings.budget);
  return (
    <>
      <div className="budget-figures">
        <b>
          {money(spent)}
          <small>of {money(settings.budget)} spent</small>
        </b>
        <span className={`health-pill ${progress.status}`}>
          {progress.status === "healthy"
            ? "On track"
            : progress.status === "approaching"
              ? "Almost there"
              : "Over budget"}
        </span>
      </div>
      <div className="progress-track">
        <div
          className={`progress-fill ${progress.status}`}
          style={{ width: `${Math.min(progress.percent, 100)}%` }}
        />
      </div>
      <div className="progress-labels">
        <span>{Math.round(progress.percent)}% used</span>
        <b>
          {money(Math.abs(progress.remaining))} {progress.remaining < 0 ? "over budget" : "left"}
        </b>
      </div>
      <p className="budget-tip">
        <Info size={15} />
        {progress.status === "healthy"
          ? "Looking good! Your spending is within budget."
          : progress.status === "approaching"
            ? "You’ve used 80% or more. Keep an eye on spending."
            : "Your expenses have exceeded this month’s budget."}
      </p>
    </>
  );
}
export function DashboardPage() {
  const { transactions, settings } = useFinance();
  const money = useMoney();
  const [month, setMonth] = useState(currentMonth);
  const monthly = transactions.filter((t) => t.date.startsWith(month));
  const summary = totals(monthly);
  const savings = totals(transactions).savings;
  const goal = goalProgress(savings, settings.goal);
  const stats = [
    {
      label: "Total balance",
      amount: summary.balance,
      icon: Wallet,
      tone: "purple",
      note: "Income minus expenses",
      featured: true,
    },
    {
      label: "Total income",
      amount: summary.income,
      icon: ArrowDownLeft,
      tone: "green",
      note: `${monthly.filter((t) => t.type === "income").length} income transactions`,
    },
    {
      label: "Total expenses",
      amount: summary.expenses,
      icon: ArrowUpRight,
      tone: "rose",
      note: `${monthly.filter((t) => t.type === "expense").length} expense transactions`,
    },
    {
      label: "Total savings",
      amount: savings,
      icon: PiggyBank,
      tone: "blue",
      note: "Your all-time surplus",
    },
  ];
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">A LITTLE CLARITY. A LOT MORE CONFIDENCE.</p>
          <h1>
            Your money, at a glance<span className="heading-dot">.</span>
          </h1>
          <p>Welcome back, {settings.name}. Let’s make every rupee count.</p>
        </div>
        <div className="heading-actions">
          <MonthPicker month={month} setMonth={setMonth} />
          <AddTransactionButton />
        </div>
      </div>
      <div className="stats-grid">
        {stats.map((s) => (
          <article key={s.label} className={`stat-card ${s.featured ? "featured" : ""}`}>
            <div className="stat-top">
              <span>{s.label}</span>
              <span className={`stat-icon ${s.tone}`}>
                <s.icon size={20} />
              </span>
            </div>
            <h2>{money(s.amount)}</h2>
            <div className="stat-note">
              {s.featured ? (
                <span className="balance-dot" />
              ) : (
                <span className={`tiny-icon ${s.tone}`}>
                  <ArrowUpRight size={13} />
                </span>
              )}
              {s.note}
            </div>
          </article>
        ))}
      </div>
      <div className="dashboard-charts">
        <section className="panel expense-panel">
          <div className="section-heading">
            <div>
              <h2>Spending overview</h2>
              <p>A day-by-day look at your expenses</p>
            </div>
            <span className="chart-key">
              <i /> Expenses
            </span>
          </div>
          <SpendingChart month={month} />
          <div className="chart-foot">
            <span>
              <span className="status-dot" /> Your spending, in perspective
            </span>
            <b>
              {new Date(month + "-01T12:00:00").toLocaleDateString("en-US", {
                month: "long",
                year: "numeric",
              })}
            </b>
          </div>
        </section>
        <section className="panel">
          <div className="section-heading">
            <div>
              <h2>Where your money goes</h2>
              <p>Expenses by category</p>
            </div>
            <Button asChild variant="ghost" size="icon" title="View analytics">
              <Link to="/analytics">
                <ArrowUpRight />
              </Link>
            </Button>
          </div>
          <CategoryChart month={month} />
        </section>
      </div>
      <div className="dashboard-bottom">
        <section className="panel recent-panel">
          <div className="section-heading">
            <div>
              <h2>Recent transactions</h2>
              <p>Your latest money moves</p>
            </div>
            <Button variant="link" asChild>
              <Link to="/transactions">
                View all <ArrowRight size={15} />
              </Link>
            </Button>
          </div>
          <TransactionTable
            transactions={[...monthly].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5)}
          />
        </section>
        <div className="dashboard-side">
          <section className="panel budget-panel">
            <div className="section-heading">
              <h2>
                <span className="small-icon">
                  <Wallet size={17} />
                </span>
                Monthly budget
              </h2>
              <Button variant="ghost" size="icon" asChild title="Manage budget">
                <Link to="/budget">
                  <ArrowUpRight />
                </Link>
              </Button>
            </div>
            <BudgetOverview month={month} />
          </section>
          <section className="savings-highlight">
            <div className="savings-highlight-head">
              <span className="small-icon">
                <Target size={19} />
              </span>
              <span>SAVING FOR WHAT’S NEXT</span>
              <Sparkles size={17} />
            </div>
            <h3>{settings.goalName}</h3>
            <p>
              {money(savings)} <span>of {money(settings.goal)} saved</span>
            </p>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${goal.percent}%` }} />
            </div>
            <Link to="/savings">
              One step closer to your goal <ArrowRight size={16} />
            </Link>
          </section>
        </div>
      </div>
    </>
  );
}
export function AnalyticsPage() {
  const [month, setMonth] = useState(currentMonth);
  const [period, setPeriod] = useState<"month" | "week">("month");
  const { transactions } = useFinance();
  const money = useMoney();
  const summary = totals(transactions.filter((t) => t.date.startsWith(month)));
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">SEE THE BIGGER PICTURE</p>
          <h1>Spending insights</h1>
          <p>Understand your habits. Make room for what matters.</p>
        </div>
        <MonthPicker month={month} setMonth={setMonth} />
      </div>
      <div className="analytics-summary">
        <div>
          <span>Monthly income</span>
          <b className="text-success">{money(summary.income)}</b>
        </div>
        <div>
          <span>Monthly expenses</span>
          <b>{money(summary.expenses)}</b>
        </div>
        <div>
          <span>Monthly surplus</span>
          <b className="text-primary">{money(summary.balance)}</b>
        </div>
        <div>
          <span>Savings rate</span>
          <b>{summary.income ? Math.round((summary.balance / summary.income) * 100) : 0}%</b>
        </div>
      </div>
      <div className="dashboard-charts">
        <section className="panel">
          <div className="section-heading">
            <div>
              <h2>Income vs. expenses</h2>
              <p>{period === "week" ? "Spending grouped by weekday" : "Your daily cash flow"}</p>
            </div>
            <div className="type-switch compact">
              <Button
                variant="ghost"
                className={period === "month" ? "selected" : ""}
                onClick={() => setPeriod("month")}
              >
                Monthly
              </Button>
              <Button
                variant="ghost"
                className={period === "week" ? "selected" : ""}
                onClick={() => setPeriod("week")}
              >
                Weekly
              </Button>
            </div>
          </div>
          <div className="flex gap-4 px-6 pb-4 text-xs">
            <span className="chart-key">
              <i />
              Expenses
            </span>
            <span className="chart-key income-key">
              <i />
              Income
            </span>
          </div>
          <SpendingChart month={month} comparison weekly={period === "week"} />
        </section>
        <section className="panel">
          <div className="section-heading">
            <div>
              <h2>Category breakdown</h2>
              <p>How your expenses add up</p>
            </div>
          </div>
          <CategoryChart month={month} />
        </section>
      </div>
      <section className="panel mt-6">
        <div className="section-heading">
          <h2>Monthly report</h2>
        </div>
        <div className="report-list">
          {categories.map((category) => {
            const spending = transactions
              .filter(
                (t) => t.type === "expense" && t.date.startsWith(month) && t.category === category,
              )
              .reduce((s, t) => s + t.amount, 0);
            return (
              <div key={category}>
                <span className={`legend-dot ${category.toLowerCase()}`} />
                <b>{category}</b>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${summary.expenses ? (spending / summary.expenses) * 100 : 0}%`,
                    }}
                  />
                </div>
                <span>{money(spending)}</span>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
