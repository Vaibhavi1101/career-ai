"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";

import {
  Settings,
  User,
  Mail,
  ShieldCheck,
  LogOut,
  AlertCircle,
  LockKeyhole,
} from "lucide-react";

export default function SettingsPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [signingOut, setSigningOut] = useState(false);
  const [email, setEmail] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function fetchAccount() {
      try {
        setLoading(true);
        setErrorMessage("");

        const {
          data: { user },
          error,
        } = await supabase.auth.getUser();

        if (error) throw error;

        if (!user) {
          router.replace("/login");
          return;
        }

        if (!cancelled) {
          setEmail(user.email || "");
        }
      } catch (error: any) {
        console.error("Settings loading error:", error);

        if (!cancelled) {
          setErrorMessage(
            error?.message || "Unable to load account settings."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchAccount();

    return () => {
      cancelled = true;
    };
  }, [router]);

  async function handleSignOut() {
    if (signingOut) return;

    try {
      setSigningOut(true);
      setErrorMessage("");

      const { error } = await supabase.auth.signOut();

      if (error) throw error;

      router.replace("/login");
    } catch (error: any) {
      console.error("Sign out error:", error);

      setErrorMessage(
        error?.message || "Unable to sign out. Please try again."
      );
      setSigningOut(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600 dark:border-blue-950 dark:border-t-blue-400" />
          <p className="font-sans text-sm text-muted-foreground">
            Loading account settings...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-10">

      {/* HEADER */}
      <div className="mb-8 sm:mb-10">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 via-emerald-600 to-violet-600 text-white shadow-md shadow-blue-900/10">
            <Settings className="h-5 w-5" />
          </div>

          <div>
            <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Settings
            </h1>
            <p className="mt-1 font-sans text-sm text-muted-foreground sm:text-base">
              Manage your CareerAI account and account access.
            </p>
          </div>
        </div>
      </div>

      {/* ERROR */}
      {errorMessage && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-red-700 transition-colors dark:border-red-900/70 dark:bg-red-950/30 dark:text-red-300"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <p className="font-sans text-sm leading-6">
            {errorMessage}
          </p>
        </div>
      )}

      <div className="space-y-5">

        {/* ACCOUNT INFORMATION */}
        <section className="rounded-3xl border border-border bg-card p-5 shadow-[0_2px_12px_rgba(30,41,59,0.05)] transition-colors duration-300 dark:shadow-[0_4px_16px_rgba(0,0,0,0.12)] sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300">
              <User className="h-5 w-5" />
            </div>

            <div>
              <h2 className="font-heading text-xl font-bold text-card-foreground">
                Account Information
              </h2>
              <p className="font-sans text-sm text-muted-foreground">
                Your registered account details.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-4 rounded-2xl border border-border bg-muted/40 p-4 sm:flex-row sm:items-center sm:p-5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
              <Mail className="h-5 w-5" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="font-sans text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Registered Email
              </p>

              <p className="mt-1 break-all font-sans text-base font-semibold text-foreground">
                {email || "Not available"}
              </p>

              <p className="mt-1 font-sans text-sm text-muted-foreground">
                This email is associated with your CareerAI account.
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2 self-start rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 dark:border-emerald-800 dark:bg-emerald-950/40">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span className="font-sans text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                Registered
              </span>
            </div>
          </div>
        </section>

        {/* ACCOUNT SECURITY */}
        <section className="rounded-3xl border border-border bg-card p-5 shadow-[0_2px_12px_rgba(30,41,59,0.05)] transition-colors duration-300 dark:shadow-[0_4px_16px_rgba(0,0,0,0.12)] sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
              <ShieldCheck className="h-5 w-5" />
            </div>

            <div>
              <h2 className="font-heading text-xl font-bold text-card-foreground">
                Account Access
              </h2>
              <p className="font-sans text-sm text-muted-foreground">
                Information about your account security.
              </p>
            </div>
          </div>

          <p className="font-sans text-sm leading-7 text-muted-foreground sm:text-base">
            Your CareerAI account uses Supabase authentication. Keep your
            login credentials private and remember to sign out when using
            a shared device.
          </p>

          <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-emerald-200/80 bg-emerald-50/70 p-4 dark:border-emerald-900/70 dark:bg-emerald-950/25 sm:flex-row sm:items-center">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300">
              <LockKeyhole className="h-4 w-4" />
            </div>

            <div>
              <p className="font-sans text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                Authentication is active
              </p>
              <p className="mt-0.5 font-sans text-xs text-emerald-700/80 dark:text-emerald-400/80">
                Your account is authenticated for this session.
              </p>
            </div>

            <ShieldCheck className="ml-auto hidden h-5 w-5 text-emerald-600 dark:text-emerald-400 sm:block" />
          </div>
        </section>

        {/* SIGN OUT */}
        <section className="rounded-3xl border border-red-200/80 bg-card p-5 shadow-[0_2px_12px_rgba(30,41,59,0.04)] transition-colors duration-300 dark:border-red-900/50 dark:shadow-[0_4px_16px_rgba(0,0,0,0.12)] sm:p-8">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950/50 dark:text-red-400">
              <LogOut className="h-5 w-5" />
            </div>

            <div>
              <h2 className="font-heading text-xl font-bold text-card-foreground">
                Sign Out
              </h2>
              <p className="font-sans text-sm text-muted-foreground">
                End your current session.
              </p>
            </div>
          </div>

          <p className="font-sans text-sm leading-7 text-muted-foreground sm:text-base">
            Sign out of your CareerAI account on this device. You will
            need to log in again to access your dashboard.
          </p>

          <div className="mt-6 flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-sans text-xs text-muted-foreground">
              Make sure your work is saved before signing out.
            </p>

            <Button
              variant="destructive"
              size="lg"
              onClick={handleSignOut}
              disabled={signingOut}
              className="w-full sm:w-auto"
            >
              <LogOut className="h-4 w-4" />
              {signingOut ? "Signing Out..." : "Sign Out"}
            </Button>
          </div>
        </section>
      </div>

      {/* FOOTER NOTE */}
      <p className="mt-8 text-center font-sans text-xs text-muted-foreground">
        CareerAI · Account Settings
      </p>
    </div>
  );
}