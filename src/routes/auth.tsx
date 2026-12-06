import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Cloud, ArrowLeft } from "lucide-react";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { lovable } from "@/integrations/lovable/index";
import { supabase } from "@/integrations/supabase/client";
import { useFinance } from "@/components/spendwise/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Optional account | SpendWise" },
      {
        name: "description",
        content: "Sign in to sync your spending and profile, or continue using SpendWise locally.",
      },
      { property: "og:title", content: "Optional account | SpendWise" },
      {
        property: "og:description",
        content: "Sign in to sync your spending and profile, or continue using SpendWise locally.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});
function AuthPage() {
  const { user } = useFinance();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup" | "reset">("signin");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (user) void navigate({ to: "/settings", replace: true });
  }, [user, navigate]);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    const data = new FormData(e.currentTarget);
    const email = String(data.get("email")).trim();
    const password = String(data.get("password") ?? "");
    try {
      if (mode === "reset") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        setMessage("If an account exists, a password-reset link is on its way. Check your email.");
      } else if (mode === "signup") {
        const { data: result, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
        if (!result.session)
          setMessage(
            "Check your email to confirm your account. Your local data stays on this device until you choose to import it.",
          );
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Sign-in failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  async function social(provider: "google" | "lovable") {
    setBusy(true);
    setMessage("");
    try {
      const result = await lovable.auth.signInWithOAuth(provider, {
        redirect_uri: window.location.origin,
      });
      if (result.error) setMessage(result.error.message);
    } catch {
      setMessage("Sign-in could not be completed. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="account-page">
      <Cloud size={32} className="text-primary mb-4" />
      <p className="eyebrow">YOUR OPTIONAL SPENDWISE ACCOUNT</p>
      <h1>
        {mode === "reset"
          ? "Forgot your password?"
          : mode === "signup"
            ? "Create an account"
            : "Welcome back"}
      </h1>
      <p className="text-muted-foreground mt-3 mb-6">
        {mode === "reset"
          ? "We’ll email you a secure reset link."
          : "Your spending, budget, savings goal and profile — together on every device."}
      </p>
      {mode !== "reset" && (
        <>
          <div className="theme-options mb-6">
            <Button
              variant="outline"
              className={mode === "signin" ? "selected" : ""}
              onClick={() => {
                setMode("signin");
                setMessage("");
              }}
            >
              Sign in
            </Button>
            <Button
              variant="outline"
              className={mode === "signup" ? "selected" : ""}
              onClick={() => {
                setMode("signup");
                setMessage("");
              }}
            >
              Create account
            </Button>
          </div>
          <div className="flex flex-col gap-3 mb-6">
            <Button
              variant="outline"
              className="google-signin"
              disabled={busy}
              onClick={() => social("google")}
            >
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                />
              </svg>
              Continue with Google
            </Button>
            <Button variant="outline" disabled={busy} onClick={() => social("lovable")}>
              <LovableMark />
              Continue with Lovable
            </Button>
          </div>
          <p className="text-center text-muted-foreground mb-5">or with email</p>
        </>
      )}
      <form className="transaction-form" onSubmit={submit}>
        <label>
          Email address
          <Input
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="you@college.edu"
          />
        </label>
        {mode !== "reset" && (
          <label>
            Password
            <Input
              name="password"
              type="password"
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              minLength={mode === "signup" ? 8 : 1}
              required
            />
          </label>
        )}
        <Button type="submit" disabled={busy}>
          {busy
            ? "Please wait…"
            : mode === "reset"
              ? "Send reset link"
              : mode === "signup"
                ? "Create account with email"
                : "Sign in with email"}
        </Button>
      </form>
      {message && (
        <p role="status" className="mt-4 text-sm">
          {message}
        </p>
      )}
      <div className="flex flex-wrap justify-between gap-2 mt-5">
        <Button
          variant="ghost"
          onClick={() => {
            setMode(mode === "reset" ? "signin" : "reset");
            setMessage("");
          }}
        >
          {mode === "reset" ? "Back to sign in" : "Forgot password?"}
        </Button>
        <Button asChild variant="ghost">
          <Link to="/">
            <ArrowLeft />
            Continue local-only
          </Link>
        </Button>
      </div>
    </section>
  );
}
