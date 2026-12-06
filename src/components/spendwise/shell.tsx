import { useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  ArrowLeftRight,
  ChartNoAxesCombined,
  Wallet,
  PiggyBank,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronDown,
  ArrowUpRight,
  GraduationCap,
  Sparkles,
  Cloud,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useFinance } from "./store";
const nav = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/transactions", label: "Transactions", icon: ArrowLeftRight },
  { to: "/analytics", label: "Analytics", icon: ChartNoAxesCombined },
  { to: "/budget", label: "Budget", icon: Wallet },
  { to: "/savings", label: "Savings", icon: PiggyBank },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;
export function AppShell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobile, setMobile] = useState(false);
  const pathname = useRouterState({ select: (r) => r.location.pathname });
  const { settings, storageError, user, syncStatus } = useFinance();
  const title = nav.find((n) => n.to === pathname)?.label ?? "Account";
  return (
    <div className={`app-shell ${collapsed ? "sidebar-mini" : ""}`}>
      <aside className={`app-sidebar ${mobile ? "mobile-open" : ""}`}>
        <Link to="/" className="brand">
          <span className="brand-symbol">
            <Wallet size={22} />
          </span>
          <span className="brand-word">
            Spend<span>Wise</span>
            <small>YOUR MONEY, YOUR WAY</small>
          </span>
        </Link>
        <div className="workspace">
          <span className="workspace-icon">
            <GraduationCap size={19} />
          </span>
          <div>
            <b>Student workspace</b>
            <small>{user ? "Cloud account" : "Local only"}</small>
          </div>
          <ChevronDown size={14} />
        </div>
        <p className="nav-label">WORKSPACE</p>
        <nav>
          {nav.map((n) => (
            <Button
              key={n.to}
              variant="ghost"
              asChild
              className={`nav-item ${pathname === n.to ? "active" : ""}`}
              title={n.label}
            >
              <Link to={n.to} onClick={() => setMobile(false)}>
                <n.icon size={20} />
                <span>{n.label}</span>
                {pathname === n.to && <i />}
              </Link>
            </Button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="student-note">
            <span className="note-icon">
              <Sparkles size={20} />
            </span>
            <b>Small steps. Big savings.</b>
            <p>A little mindful spending today goes a long way tomorrow.</p>
            <Link to="/savings">
              Set a savings goal <ArrowUpRight size={15} />
            </Link>
          </div>
          <div className="sidebar-user">
            <span className="avatar">{settings.name.slice(0, 1).toUpperCase() || "S"}</span>
            <div>
              <b>{settings.name}</b>
              <small>{user ? "Cloud account" : "Local only"}</small>
            </div>
            <Button asChild variant="ghost" size="icon" title="Account settings">
              <Link to="/settings">
                <Settings size={17} />
              </Link>
            </Button>
          </div>
        </div>
      </aside>
      {mobile && <div className="mobile-scrim" onClick={() => setMobile(false)} />}
      <div className="app-main">
        <header className="topbar">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              title="Toggle sidebar"
              aria-label="Toggle sidebar"
              onClick={() => {
                if (window.innerWidth < 900) setMobile(!mobile);
                else setCollapsed(!collapsed);
              }}
            >
              {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
            </Button>
            <span className="topbar-title">{title}</span>
          </div>
          <div className="topbar-right">
            <span className="workspace-status">
              <i />
              Personal workspace
            </span>
            <span className="topbar-divider" />
            {!user && (
              <Button variant="outline" asChild>
                <Link to="/auth">
                  <Cloud size={16} />
                  Sign in
                </Link>
              </Button>
            )}
            <Button variant="ghost" asChild className="profile-button">
              <Link to="/settings">
                <span className="avatar">{settings.name.slice(0, 1).toUpperCase() || "S"}</span>
                <span>{settings.name}</span>
                <ChevronDown size={14} />
              </Link>
            </Button>
          </div>
        </header>
        <main className="page-content">
          {storageError && (
            <p role="alert" className="warning-box">
              {storageError}
            </p>
          )}
          {children}
          <footer className="page-footer">
            <span>Made for student life. Built for better habits.</span>
            <span>
              <span className="status-dot" />{" "}
              {user ? syncStatus : "Local only · saved on this device"}
            </span>
          </footer>
        </main>
      </div>
    </div>
  );
}
