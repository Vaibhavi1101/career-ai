"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import {
  User,
  GraduationCap,
  Briefcase,
  Pencil,
  Save,
  X,
  Sparkles,
  RefreshCw,
} from "lucide-react";

type ProfileData = {
  id: string;
  full_name: string;
  grade: string;
  stream: string;
  career_goal: string;
  selected_career: string;
  bio: string;
};

const emptyProfile: ProfileData = {
  id: "",
  full_name: "",
  grade: "",
  stream: "",
  career_goal: "",
  selected_career: "",
  bio: "",
};

export default function ProfilePage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [email, setEmail] = useState("");
  const [profile, setProfile] = useState<ProfileData>(emptyProfile);
  const [draft, setDraft] = useState<ProfileData>(emptyProfile);

  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function fetchProfile() {
      try {
        setLoading(true);
        setErrorMessage("");

        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError) throw authError;

        if (!user) {
          router.replace("/login");
          return;
        }

        const { data, error } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", user.id)
          .maybeSingle();

        if (error) throw error;

        if (!data) {
          throw new Error("Your profile could not be found.");
        }

        if (cancelled) return;

        const loadedProfile: ProfileData = {
          id: user.id,
          full_name: data.full_name || "",
          grade: data.grade || "",
          stream: data.stream || "",
          career_goal: data.career_goal || "",
          selected_career: data.selected_career || "",
          bio: data.bio || "",
        };

        setEmail(user.email || "");
        setProfile(loadedProfile);
        setDraft(loadedProfile);
      } catch (error: any) {
        console.error("Profile loading error:", error);

        if (!cancelled) {
          setErrorMessage(
            error?.message || "Unable to load your profile."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchProfile();

    return () => {
      cancelled = true;
    };
  }, [router]);

  function updateDraft(field: keyof ProfileData, value: string) {
    setDraft((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function startEditing() {
    setDraft({ ...profile });
    setErrorMessage("");
    setSuccessMessage("");
    setIsEditing(true);
  }

  function cancelEditing() {
    setDraft({ ...profile });
    setErrorMessage("");
    setIsEditing(false);
  }

  async function saveProfile() {
    if (saving) return;

    try {
      setSaving(true);
      setErrorMessage("");
      setSuccessMessage("");

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        router.replace("/login");
        throw new Error("Your session has expired. Please log in again.");
      }

      if (user.id !== profile.id) {
        throw new Error("You are not authorized to update this profile.");
      }

      const { data, error } = await supabase
        .from("profiles")
        .update({
          full_name: draft.full_name.trim(),
          grade: draft.grade.trim(),
          stream: draft.stream.trim(),
          career_goal: draft.career_goal.trim(),
          bio: draft.bio.trim(),
        })
        .eq("id", user.id)
        .select("*")
        .single();

      if (error) throw error;

      const savedProfile: ProfileData = {
        id: user.id,
        full_name: data.full_name || "",
        grade: data.grade || "",
        stream: data.stream || "",
        career_goal: data.career_goal || "",
        selected_career: data.selected_career || "",
        bio: data.bio || "",
      };

      setProfile(savedProfile);
      setDraft(savedProfile);
      setIsEditing(false);
      setSuccessMessage("Your profile has been saved successfully.");
    } catch (error: any) {
      console.error("Profile save error:", error);

      setErrorMessage(
        error?.message || "Unable to save your profile. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }

  const initials =
    profile.full_name
      .split(" ")
      .filter(Boolean)
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "CA";

  const fields = [
    profile.full_name,
    profile.grade,
    profile.stream,
    profile.career_goal,
    profile.selected_career,
    profile.bio,
  ];

  const completion = Math.round(
    (fields.filter(Boolean).length / fields.length) * 100
  );

  const inputClass =
    "w-full rounded-xl border border-input bg-background px-4 py-3 font-sans text-foreground transition-colors placeholder:text-muted-foreground hover:border-blue-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30";

  const cardClass =
    "rounded-3xl border border-border bg-card p-6 shadow-[0_2px_12px_rgba(30,41,59,0.06)] transition-colors duration-300 dark:shadow-[0_4px_16px_rgba(0,0,0,0.12)] sm:p-8";

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-6">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-blue-500/20 border-t-blue-600 dark:border-t-blue-400" />
          <p className="mt-5 font-sans text-base text-muted-foreground">
            Loading profile...
          </p>
        </div>
      </div>
    );
  }

  if (errorMessage && !profile.id) {
    return (
      <div className="mx-auto max-w-3xl bg-background px-6 py-20 text-center">
        <p role="alert" className="font-sans text-red-600 dark:text-red-400">
          {errorMessage}
        </p>

        <Button
          onClick={() => window.location.reload()}
          className="mt-6"
        >
          <RefreshCw className="h-4 w-4" />
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background px-5 py-8 text-foreground transition-colors duration-300 sm:px-8 md:px-10 md:py-10">
      <div className="mx-auto max-w-6xl">

        {/* HEADER */}
        <section className={cardClass}>
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="flex min-w-0 flex-col items-start gap-5 sm:flex-row sm:items-center sm:gap-6">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(135deg,#2563EB_0%,#087568_24%,#5B21B6_100%)] text-2xl font-bold text-white shadow-lg shadow-blue-500/15 sm:h-24 sm:w-24 sm:text-3xl">
                {initials}
              </div>

              <div className="min-w-0 w-full">
                {isEditing ? (
                  <input
                    value={draft.full_name}
                    onChange={(e) =>
                      updateDraft("full_name", e.target.value)
                    }
                    maxLength={100}
                    aria-label="Full name"
                    className={`${inputClass} font-heading text-2xl font-bold sm:text-3xl`}
                  />
                ) : (
                  <h1 className="break-words font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                    {profile.full_name || "Your Name"}
                  </h1>
                )}

                <p className="mt-2 break-all font-sans text-sm text-muted-foreground sm:text-base">
                  {email}
                </p>
              </div>
            </div>

            {!isEditing ? (
              <Button
                onClick={startEditing}
                variant="outline"
                size="icon-lg"
                aria-label="Edit profile"
                className="shrink-0"
              >
                <Pencil className="h-5 w-5" />
              </Button>
            ) : (
              <div className="flex shrink-0 gap-3">
                <Button
                  onClick={cancelEditing}
                  disabled={saving}
                  variant="outline"
                  size="icon-lg"
                  aria-label="Cancel editing"
                >
                  <X className="h-5 w-5" />
                </Button>

                <Button
                  onClick={saveProfile}
                  disabled={saving}
                  variant="primary"
                  size="icon-lg"
                  aria-label="Save profile"
                >
                  <Save className="h-5 w-5" />
                </Button>
              </div>
            )}
          </div>
        </section>

        {/* FEEDBACK */}
        {errorMessage && (
          <div
            role="alert"
            className="mt-6 rounded-2xl border border-red-500/20 bg-red-500/10 px-6 py-4 font-sans text-sm text-red-700 dark:text-red-300"
          >
            {errorMessage}
          </div>
        )}

        {successMessage && (
          <div
            role="status"
            className="mt-6 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-6 py-4 font-sans text-sm text-emerald-700 dark:text-emerald-300"
          >
            {successMessage}
          </div>
        )}

        {/* PROFILE COMPLETION */}
        <section className={`${cardClass} mt-6`}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-heading text-lg font-bold text-foreground">
                Profile Completion
              </h2>
              <p className="mt-1 font-sans text-sm text-muted-foreground">
                Complete your details to strengthen your career profile.
              </p>
            </div>

            <span className="font-heading text-xl font-bold text-blue-600 dark:text-blue-400">
              {completion}%
            </span>
          </div>

          <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-600 via-emerald-500 to-violet-600 transition-[width] duration-700 ease-out"
              style={{ width: `${completion}%` }}
            />
          </div>
        </section>

        {/* ABOUT ME */}
        <section className={`${cardClass} mt-6`}>
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10">
              <User className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>

            <h2 className="font-heading text-xl font-bold text-foreground">
              About Me
            </h2>
          </div>

          {isEditing ? (
            <textarea
              value={draft.bio}
              onChange={(e) => updateDraft("bio", e.target.value)}
              rows={5}
              maxLength={1000}
              className={`${inputClass} min-h-32 resize-y`}
              placeholder="Tell CareerAI a little about yourself..."
            />
          ) : (
            <p className="whitespace-pre-wrap font-sans leading-7 text-muted-foreground">
              {profile.bio || "Tell CareerAI a little about yourself."}
            </p>
          )}
        </section>

        {/* ACADEMIC INFORMATION */}
        <section className={`${cardClass} mt-6`}>
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10">
              <GraduationCap className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            </div>

            <h2 className="font-heading text-xl font-bold text-foreground">
              Academic Information
            </h2>
          </div>

          <div className="grid gap-7 sm:grid-cols-2 sm:gap-8">
            <div>
              <label className="mb-2 block font-sans text-sm font-medium text-muted-foreground">
                Grade
              </label>

              {isEditing ? (
                <input
                  value={draft.grade}
                  onChange={(e) => updateDraft("grade", e.target.value)}
                  maxLength={50}
                  className={inputClass}
                />
              ) : (
                <p className="font-sans font-medium text-foreground">
                  {profile.grade || "Not specified"}
                </p>
              )}
            </div>

            <div>
              <label className="mb-2 block font-sans text-sm font-medium text-muted-foreground">
                Stream
              </label>

              {isEditing ? (
                <input
                  value={draft.stream}
                  onChange={(e) => updateDraft("stream", e.target.value)}
                  maxLength={100}
                  className={inputClass}
                />
              ) : (
                <p className="font-sans font-medium text-foreground">
                  {profile.stream || "Not specified"}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* CAREER INFORMATION */}
        <section className={`${cardClass} mt-6`}>
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10">
              <Briefcase className="h-5 w-5 text-violet-600 dark:text-violet-400" />
            </div>

            <h2 className="font-heading text-xl font-bold text-foreground">
              Career Information
            </h2>
          </div>

          <div className="grid gap-7 sm:grid-cols-2 sm:gap-8">
            <div>
              <label className="mb-2 block font-sans text-sm font-medium text-muted-foreground">
                Career Goal
              </label>

              {isEditing ? (
                <input
                  value={draft.career_goal}
                  onChange={(e) =>
                    updateDraft("career_goal", e.target.value)
                  }
                  maxLength={200}
                  className={inputClass}
                />
              ) : (
                <p className="font-sans font-medium text-foreground">
                  {profile.career_goal || "Not specified"}
                </p>
              )}
            </div>

            <div>
              <label className="mb-2 block font-sans text-sm font-medium text-muted-foreground">
                Selected Career
              </label>

              <p className="font-sans font-medium text-foreground">
                {profile.selected_career || "Not selected yet"}
              </p>

              <Button
                type="button"
                onClick={() => router.push("/dashboard/career-explorer")}
                variant="link"
                className="mt-3 px-0"
              >
                Change through Career Explorer
              </Button>
            </div>
          </div>
        </section>

        {/* PROFILE INSIGHT */}
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-blue-500/15 bg-gradient-to-r from-blue-500/5 via-emerald-500/5 to-violet-500/5 p-5">
          <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-violet-500" />
          <p className="font-sans text-sm leading-6 text-muted-foreground">
            Your profile helps CareerAI personalize career recommendations
            and keep your Career Journey aligned with your goals.
          </p>
        </div>
      </div>
    </div>
  );
}