
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

import {
  Settings,
  User,
  Mail,
  ShieldCheck,
  LogOut,
  AlertCircle,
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
      <div className="flex items-center justify-center min-h-[70vh]">
        <p className="text-zinc-500 text-lg">
          Loading account settings...
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">

      {/* HEADER */}
      <div>
        <div className="flex items-center gap-3">
          <Settings className="w-8 h-8 text-indigo-600" />

          <h1 className="text-4xl font-bold text-zinc-900">
            Settings
          </h1>
        </div>

        <p className="text-zinc-500 mt-3">
          Manage your CareerAI account and account access.
        </p>
      </div>

      {/* ERROR */}
      {errorMessage && (
        <div
          role="alert"
          className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-6 py-4 text-red-700 flex items-start gap-3"
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <p>{errorMessage}</p>
        </div>
      )}

      {/* ACCOUNT INFORMATION */}
      <div className="mt-10 bg-white rounded-[32px] border border-zinc-200 shadow-sm p-8">
        <div className="flex items-center gap-3 mb-7">
          <User className="w-6 h-6 text-indigo-600" />

          <h2 className="text-xl font-semibold text-zinc-900">
            Account Information
          </h2>
        </div>

        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center shrink-0">
            <Mail className="w-6 h-6 text-indigo-600" />
          </div>

          <div>
            <p className="text-sm text-zinc-500">
              Registered Email
            </p>

            <p className="font-semibold text-zinc-900 mt-1 break-all">
              {email || "Not available"}
            </p>

            <p className="text-sm text-zinc-500 mt-2">
              This email is associated with your CareerAI account.
            </p>
          </div>
        </div>
      </div>

      {/* ACCOUNT SECURITY */}
      <div className="mt-6 bg-white rounded-[32px] border border-zinc-200 shadow-sm p-8">
        <div className="flex items-center gap-3 mb-5">
          <ShieldCheck className="w-6 h-6 text-emerald-600" />

          <h2 className="text-xl font-semibold text-zinc-900">
            Account Access
          </h2>
        </div>

        <p className="text-zinc-600 leading-7">
          Your CareerAI account uses Supabase authentication. Keep your
          login credentials private and sign out when using a shared device.
        </p>

        <div className="mt-5 flex items-center gap-2 text-sm text-emerald-700 font-medium">
          <ShieldCheck className="w-4 h-4" />
          Account authentication is active for this session.
        </div>
      </div>

      {/* SIGN OUT */}
      <div className="mt-6 bg-white rounded-[32px] border border-zinc-200 shadow-sm p-8">
        <div className="flex items-center gap-3 mb-4">
          <LogOut className="w-6 h-6 text-red-600" />

          <h2 className="text-xl font-semibold text-zinc-900">
            Sign Out
          </h2>
        </div>

        <p className="text-zinc-600 leading-7">
          Sign out of your CareerAI account on this device. You will need
          to log in again to access your dashboard.
        </p>

        <button
          onClick={handleSignOut}
          disabled={signingOut}
          className="mt-6 inline-flex items-center gap-3 px-6 py-3 rounded-xl bg-red-600 text-white font-semibold hover:bg-red-700 transition disabled:opacity-50"
        >
          <LogOut className="w-5 h-5" />

          {signingOut ? "Signing Out..." : "Sign Out"}
        </button>
      </div>

    </div>
  );
}