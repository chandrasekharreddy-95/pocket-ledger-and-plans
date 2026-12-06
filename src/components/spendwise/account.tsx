import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Cloud, RefreshCw, LogOut, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useFinance } from "./store";

export function AccountSettings() {
  const { user, syncStatus, syncError, syncNow, signOut, importLocal } = useFinance();
  const [importing, setImporting] = useState(false);
  const [busy, setBusy] = useState(false);
  async function run(action: () => Promise<void>) {
    setBusy(true);
    try {
      await action();
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="panel mb-6">
      <div className="section-heading">
        <div>
          <h2>
            <Cloud size={20} /> Account & cloud sync
          </h2>
          <p>{user ? user.email : "Local-only workspace"}</p>
        </div>
      </div>
      <div className="settings-body">
        <p className="text-muted-foreground mb-4">
          {user ? syncStatus : "Your data stays on this device. An account is optional."}
        </p>
        {syncError && (
          <p role="alert" className="warning-box mb-4">
            {syncError}
          </p>
        )}
        {user ? (
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" disabled={busy} onClick={() => run(syncNow)}>
              <RefreshCw />
              Sync now
            </Button>
            <Button variant="outline" disabled={busy} onClick={() => setImporting(true)}>
              <Upload />
              Import local data
            </Button>
            <Button variant="outline" disabled={busy} onClick={() => run(signOut)}>
              <LogOut />
              Sign out · local-only
            </Button>
          </div>
        ) : (
          <Button asChild>
            <Link to="/auth">
              <Cloud />
              Sign in or create account
            </Link>
          </Button>
        )}
      </div>
      <Dialog open={importing} onOpenChange={setImporting}>
        <DialogContent>
          <DialogTitle>Import this device’s local data?</DialogTitle>
          <DialogDescription>
            Local transactions will be added to this account without duplicates. The local profile,
            preferences, budget and savings goal will replace this account’s settings. Your separate
            local-only copy stays unchanged.
          </DialogDescription>
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setImporting(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                importLocal();
                setImporting(false);
              }}
            >
              Import & sync
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
