
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

import {
  Briefcase,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  X,
} from "lucide-react";

type Recommendation = {
  career: string;
  confidence: number;
  recommendedBy: string[];
  reason: string;
};

export default function CareerExplorerPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [profile, setProfile] = useState<any>(null);

  const [recommendations, setRecommendations] =
    useState<Recommendation[]>([]);

  const [selectedCareer, setSelectedCareer] =
    useState<Recommendation | null>(null);

  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);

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

        if (cancelled) return;

        setProfile(data);

        const savedRecommendations = Array.isArray(
          data?.career_recommendations
        )
          ? data.career_recommendations
          : [];

        const validRecommendations = savedRecommendations.filter(
          (item: any) =>
            item &&
            typeof item.career === "string" &&
            item.career.trim().length > 0
        );

        setRecommendations(validRecommendations);
      } catch (error: any) {
        console.error("Career Explorer loading error:", error);

        if (!cancelled) {
          setErrorMessage(
            error?.message ||
              "Unable to load career recommendations. Please try again."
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

  async function chooseCareer() {
    if (!selectedCareer || saving) return;

    setSaving(true);
    setErrorMessage("");
    setSuccessMessage("");

    let profileUpdated = false;
    const previousCareer = profile?.selected_career ?? null;

    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError) throw sessionError;

      if (!session?.user || !session.access_token) {
        router.replace("/login");
        throw new Error("Your session has expired. Please log in again.");
      }

      const { error: profileUpdateError } = await supabase
        .from("profiles")
        .update({
          selected_career: selectedCareer.career,
        })
        .eq("id", session.user.id);

      if (profileUpdateError) throw profileUpdateError;

      profileUpdated = true;

      const response = await fetch("/api/generate-roadmap", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({}),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          result.error || "Failed to generate your career roadmap."
        );
      }

      setProfile((previous: any) => ({
        ...previous,
        selected_career: selectedCareer.career,
      }));

      setShowModal(false);
      router.push("/dashboard/career-journey");
    } catch (error: any) {
      console.error("Career selection error:", error);

      if (profileUpdated) {
        const { error: rollbackError } = await supabase
          .from("profiles")
          .update({
            selected_career: previousCareer,
          })
          .eq("id", profile?.id);

        if (rollbackError) {
          console.error(
            "Could not restore previous selected career:",
            rollbackError
          );

          setErrorMessage(
            "Roadmap generation failed, and your previous career selection could not be restored. Please check your profile."
          );
        } else {
          setErrorMessage(
            error?.message ||
              "Roadmap generation failed. Your previous career selection has been restored."
          );
        }
      } else {
        setErrorMessage(
          error?.message || "Unable to select this career. Please try again."
        );
      }
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <p className="text-zinc-500">
          Loading career recommendations...
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">

      {/* PAGE TITLE */}
      <div>
        <h1 className="text-4xl font-bold text-zinc-900">
          Career Explorer
        </h1>

        <p className="text-zinc-500 mt-3">
          Compare all AI-generated career recommendations before choosing
          your career journey.
        </p>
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

      {/* OVERALL PROFILE */}
      <div className="mt-8 bg-white rounded-3xl border border-zinc-200 p-8 shadow-sm">
        <div className="flex items-center gap-3">
          <Sparkles className="w-6 h-6 text-indigo-600" />

          <h2 className="text-xl font-semibold">
            Overall Career Profile
          </h2>
        </div>

        <p className="text-zinc-600 leading-8 mt-5 whitespace-pre-wrap">
          {profile?.overall_summary ||
            "Complete assessments to build your overall career profile."}
        </p>
      </div>

      {/* CURRENT SELECTION */}
      {profile?.selected_career && (
        <div className="mt-6 bg-indigo-50 border border-indigo-100 rounded-2xl p-6">
          <p className="text-sm text-indigo-600 font-medium">
            Currently Selected Career
          </p>

          <h2 className="text-xl font-bold text-indigo-950 mt-1">
            {profile.selected_career}
          </h2>
        </div>
      )}

      {/* EMPTY STATE */}
      {recommendations.length === 0 && (
        <div className="mt-10 bg-white rounded-3xl border border-zinc-200 p-10 text-center">
          <Briefcase className="mx-auto w-12 h-12 text-zinc-400" />

          <h2 className="text-2xl font-semibold mt-5">
            No Career Recommendations Yet
          </h2>

          <p className="text-zinc-500 mt-3">
            Complete more assessments to unlock personalized career
            recommendations.
          </p>

          <button
            onClick={() => router.push("/dashboard/assessments")}
            className="mt-8 bg-gradient-to-r from-indigo-600 to-violet-600 text-white px-6 py-3 rounded-xl font-semibold hover:opacity-90 transition"
          >
            Go To Assessments
          </button>
        </div>
      )}

      {/* RECOMMENDATIONS */}
      {recommendations.length > 0 && (
        <div className="grid lg:grid-cols-2 gap-7 mt-10">
          {recommendations.map((career, index) => {
            const confidence = Math.min(
              100,
              Math.max(0, Number(career.confidence) || 0)
            );

            const recommendedBy = Array.isArray(career.recommendedBy)
              ? career.recommendedBy.filter(
                  (item) => typeof item === "string"
                )
              : [];

            return (
              <div
                key={`${career.career}-${index}`}
                className="bg-white rounded-3xl border border-zinc-200 shadow-sm p-7"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-zinc-900">
                      {career.career}
                    </h2>

                    <p className="text-zinc-500 mt-2">
                      AI Career Match
                    </p>
                  </div>

                  <Briefcase className="w-8 h-8 text-indigo-600" />
                </div>

                {/* CONFIDENCE */}
                <div className="mt-8">
                  <div className="flex justify-between mb-3">
                    <span className="font-medium">
                      Confidence
                    </span>

                    <span className="font-semibold text-indigo-600">
                      {confidence}%
                    </span>
                  </div>

                  <div className="w-full h-3 rounded-full bg-zinc-200 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-indigo-600 to-violet-600"
                      style={{ width: `${confidence}%` }}
                    />
                  </div>
                </div>

                {/* RECOMMENDED BY */}
                <div className="mt-8">
                  <h3 className="font-semibold">
                    Recommended By
                  </h3>

                  <div className="flex flex-wrap gap-3 mt-4">
                    {recommendedBy.length > 0 ? (
                      recommendedBy.map((item, itemIndex) => (
                        <span
                          key={`${item}-${itemIndex}`}
                          className="px-4 py-2 rounded-full bg-indigo-50 text-indigo-700 text-sm font-medium"
                        >
                          {item}
                        </span>
                      ))
                    ) : (
                      <span className="text-sm text-zinc-500">
                        Assessment sources not available.
                      </span>
                    )}
                  </div>
                </div>

                {/* REASON */}
                <div className="mt-8">
                  <h3 className="font-semibold">
                    Why this career?
                  </h3>

                  <p className="text-zinc-600 leading-7 mt-3">
                    {career.reason || "No additional explanation available."}
                  </p>
                </div>

                {/* BUTTON */}
                <button
                  onClick={() => {
                    setErrorMessage("");
                    setSelectedCareer(career);
                    setShowModal(true);
                  }}
                  disabled={saving}
                  className="mt-8 w-full bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-xl py-3 font-semibold flex items-center justify-center gap-2 hover:opacity-90 transition disabled:opacity-50"
                >
                  {profile?.selected_career === career.career
                    ? "Continue With This Career"
                    : "Choose Career"}

                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* CONFIRMATION MODAL */}
      {showModal && selectedCareer && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-6">
          <div className="bg-white rounded-3xl p-8 max-w-lg w-full shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-2xl font-bold text-zinc-900">
                  Choose {selectedCareer.career}?
                </h2>

                <p className="text-zinc-500 mt-2 leading-7">
                  This career will become your active career path.

                  <br />
                  <br />

                  CareerAI will now generate your personalized Career Journey
                  based on all your assessments.

                  <br />
                  <br />

                  You can change your selected career later. If you generate
                  another journey in the future, your previous journey can be
                  archived.
                </p>
              </div>

              <button
                onClick={() => setShowModal(false)}
                disabled={saving}
                className="text-zinc-500 hover:text-zinc-800 transition disabled:opacity-50"
                aria-label="Close confirmation"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="flex justify-end gap-4 mt-10">
              <button
                onClick={() => setShowModal(false)}
                disabled={saving}
                className="px-5 py-3 rounded-xl border border-zinc-200 hover:bg-zinc-100 transition disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={chooseCareer}
                disabled={saving}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-semibold hover:opacity-90 transition flex items-center gap-2 disabled:opacity-50"
              >
                <CheckCircle2 className="w-5 h-5" />

                {saving
                  ? "Generating Journey..."
                  : "Generate Journey"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}