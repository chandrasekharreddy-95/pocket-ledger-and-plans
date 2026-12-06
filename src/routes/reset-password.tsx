import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Reset password | SpendWise" },
      { name: "description", content: "Securely reset your SpendWise account password." },
      { property: "og:title", content: "Reset password | SpendWise" },
      { property: "og:description", content: "Securely reset your SpendWise account password." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResetPassword,
});
function ResetPassword() {
  const [allowed, setAllowed] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    // Capture recovery before the auth client removes the URL hash.
    const recovery = new URLSearchParams(window.location.hash.slice(1)).get("type") === "recovery";
    if (recovery) sessionStorage.setItem("spendwise-recovery", "true");
    setAllowed(recovery || sessionStorage.getItem("spendwise-recovery") === "true");
  }, []);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!allowed) return;
    const data = new FormData(e.currentTarget);
    const password = String(data.get("password"));
    if (password !== data.get("confirm")) {
      setMessage("Passwords do not match.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) {
      setMessage(error.message);
      return;
    }
    sessionStorage.removeItem("spendwise-recovery");
    setMessage("Password updated. Your account is ready.");
    await navigate({ to: "/settings" });
  }
  return (
    <section className="account-page">
      <p className="eyebrow">SPENDWISE ACCOUNT</p>
      <h1>Reset your password</h1>
      {allowed ? (
        <form className="transaction-form mt-6" onSubmit={submit}>
          <label>
            New password
            <Input
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
            />
          </label>
          <label>
            Confirm password
            <Input
              name="confirm"
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
            />
          </label>
          <Button disabled={busy} type="submit">
            {busy ? "Updating…" : "Update password"}
          </Button>
        </form>
      ) : (
        <>
          <p className="my-6 text-muted-foreground">
            Open the password-reset link in your email to continue.
          </p>
          <Button variant="outline" onClick={() => navigate({ to: "/auth" })}>
            Back to sign in
          </Button>
        </>
      )}
      {message && (
        <p role="status" className="mt-4">
          {message}
        </p>
      )}
    </section>
  );
}
