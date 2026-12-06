
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

import {
  User,
  GraduationCap,
  Briefcase,
  Pencil,
  Save,
  X,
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

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-zinc-500 text-lg">
          Loading profile...
        </p>
      </div>
    );
  }

  if (errorMessage && !profile.id) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20 text-center">
        <p role="alert" className="text-red-600">
          {errorMessage}
        </p>
        <button
          onClick={() => window.location.reload()}
          className="mt-6 px-6 py-3 rounded-xl bg-indigo-600 text-white font-semibold"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">

      {/* HEADER */}
      <div className="bg-white rounded-[32px] border border-zinc-200 shadow-sm p-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 rounded-full bg-gradient-to-r from-indigo-400 to-violet-400 flex items-center justify-center text-white text-3xl font-bold shadow-lg">
              {initials}
            </div>

            <div>
              {isEditing ? (
                <input
                  value={draft.full_name}
                  onChange={(e) =>
                    updateDraft("full_name", e.target.value)
                  }
                  maxLength={100}
                  aria-label="Full name"
                  className="text-3xl font-bold border text-zinc-700 border-zinc-200 rounded-xl px-4 py-2 w-full focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              ) : (
                <h1 className="text-3xl font-bold text-zinc-900">
                  {profile.full_name || "Your Name"}
                </h1>
              )}

              <p className="text-zinc-500 mt-2">{email}</p>
            </div>
          </div>

          {!isEditing ? (
            <button
              onClick={startEditing}
              aria-label="Edit profile"
              className="w-12 h-12 rounded-xl bg-zinc-100 hover:bg-zinc-200 transition flex items-center justify-center"
            >
              <Pencil className="w-5 h-5 text-zinc-500" />
            </button>
          ) : (
            <div className="flex gap-3">
              <button
                onClick={cancelEditing}
                disabled={saving}
                aria-label="Cancel editing"
                className="w-12 h-12 rounded-xl border border-zinc-200 hover:bg-zinc-100 transition flex items-center justify-center disabled:opacity-50"
              >
                <X className="w-5 h-5 text-zinc-500" />
              </button>

              <button
                onClick={saveProfile}
                disabled={saving}
                aria-label="Save profile"
                className="w-12 h-12 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 transition flex items-center justify-center disabled:opacity-50"
              >
                <Save className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* FEEDBACK */}
      {errorMessage && (
        <div
          role="alert"
          className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-6 py-4 text-red-700"
        >
          {errorMessage}
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          className="mt-6 rounded-2xl border border-green-200 bg-green-50 px-6 py-4 text-green-700"
        >
          {successMessage}
        </div>
      )}

      {/* PROFILE COMPLETION */}
      <div className="mt-6 bg-white rounded-[32px] border border-zinc-200 shadow-sm p-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg text-zinc-600 font-semibold">
            Profile Completion
          </h2>

          <span className="text-indigo-600 font-bold text-lg">
            {completion}%
          </span>
        </div>

        <div className="w-full h-3 bg-zinc-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 to-violet-600 transition-all duration-500"
            style={{ width: `${completion}%` }}
          />
        </div>
      </div>

      {/* BIO */}
      <div className="mt-6 bg-white rounded-[32px] border border-zinc-200 shadow-sm p-8">
        <div className="flex items-center gap-3 mb-5">
          <User className="w-5 h-5 text-indigo-600" />

          <h2 className="text-lg text-gray-600 font-semibold">
            About Me
          </h2>
        </div>

        {isEditing ? (
          <textarea
            value={draft.bio}
            onChange={(e) => updateDraft("bio", e.target.value)}
            rows={5}
            maxLength={1000}
            className="w-full text-zinc-800 border border-zinc-200 rounded-2xl p-4 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        ) : (
          <p className="text-zinc-600 leading-relaxed whitespace-pre-wrap">
            {profile.bio || "Tell CareerAI a little about yourself."}
          </p>
        )}
      </div>

      {/* ACADEMIC INFO */}
      <div className="mt-6 bg-white rounded-[32px] border border-zinc-200 shadow-sm p-8">
        <div className="flex items-center gap-3 mb-6">
          <GraduationCap className="w-5 h-5 text-indigo-600" />

          <h2 className="text-lg text-zinc-600 font-semibold">
            Academic Information
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <div>
            <p className="text-sm text-zinc-500 mb-2">Grade</p>

            {isEditing ? (
              <input
                value={draft.grade}
                onChange={(e) => updateDraft("grade", e.target.value)}
                maxLength={50}
                className="w-full text-zinc-800 border border-zinc-200 rounded-xl p-3 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            ) : (
              <p className="font-medium text-zinc-800">
                {profile.grade || "Not specified"}
              </p>
            )}
          </div>

          <div>
            <p className="text-sm text-zinc-500 mb-2">Stream</p>

            {isEditing ? (
              <input
                value={draft.stream}
                onChange={(e) => updateDraft("stream", e.target.value)}
                maxLength={100}
                className="w-full text-zinc-800 border border-zinc-200 rounded-xl p-3 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            ) : (
              <p className="font-medium text-zinc-800">
                {profile.stream || "Not specified"}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* CAREER INFO */}
      <div className="mt-6 bg-white rounded-[32px] border border-zinc-200 shadow-sm p-8">
        <div className="flex items-center gap-3 mb-6">
          <Briefcase className="w-5 h-5 text-indigo-600" />

          <h2 className="text-lg text-zinc-600 font-semibold">
            Career Information
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <div>
            <p className="text-sm text-zinc-500 mb-2">Career Goal</p>

            {isEditing ? (
              <input
                value={draft.career_goal}
                onChange={(e) =>
                  updateDraft("career_goal", e.target.value)
                }
                maxLength={200}
                className="w-full text-zinc-800 border border-zinc-200 rounded-xl p-3 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            ) : (
              <p className="font-medium text-zinc-800">
                {profile.career_goal || "Not specified"}
              </p>
            )}
          </div>

          <div>
            <p className="text-sm text-zinc-500 mb-2">Selected Career</p>

            <p className="font-medium text-zinc-800">
              {profile.selected_career || "Not selected yet"}
            </p>

            <button
              type="button"
              onClick={() => router.push("/dashboard/career-explorer")}
              className="mt-3 text-sm font-semibold text-indigo-600 hover:underline"
            >
              Change through Career Explorer
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}