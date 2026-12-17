"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";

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

        setRecommendations(
          [...validRecommendations].sort(
            (a, b) =>
              (Number(b.confidence) || 0) -
              (Number(a.confidence) || 0)
          )
        );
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
      <div className="flex min-h-[70vh] items-center justify-center bg-background px-6">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-blue-500/20 border-t-blue-600 dark:border-t-blue-400" />

          <p className="mt-5 font-sans text-base text-muted-foreground">
            Loading career recommendations...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background px-5 py-8 text-foreground transition-colors duration-300 sm:px-8 md:px-12 md:py-10">
      <div className="mx-auto max-w-7xl">

        {/* PAGE TITLE */}
        <div>
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-500/10 px-4 py-2 font-sans text-sm font-semibold text-blue-700 dark:text-blue-300">
            <Briefcase className="h-4 w-4" />
            Career Discovery
          </div>

          <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl md:text-5xl">
            Career Explorer
          </h1>

          <p className="mt-4 max-w-2xl font-sans text-base leading-relaxed text-muted-foreground sm:text-lg">
            Compare all AI-generated career recommendations before choosing
            your career journey.
          </p>
        </div>

        {/* ERROR MESSAGE */}
        {errorMessage && (
          <div
            role="alert"
            className="mt-6 rounded-2xl border border-red-500/20 bg-red-500/10 px-6 py-4 font-sans text-sm text-red-700 dark:text-red-300"
          >
            {errorMessage}
          </div>
        )}

        {/* OVERALL PROFILE */}
        <div className="relative mt-8 overflow-hidden rounded-3xl border border-border bg-card p-7 shadow-[0_2px_12px_rgba(30,41,59,0.06)] transition-[border-color,box-shadow] duration-500 hover:border-blue-500/25 hover:shadow-[0_10px_28px_-12px_rgba(37,99,235,0.14)] dark:shadow-[0_4px_16px_rgba(0,0,0,0.12)] sm:p-8">
          <div className="pointer-events-none absolute -right-12 -top-16 h-44 w-44 rounded-full bg-gradient-to-br from-blue-500/10 via-emerald-500/10 to-violet-500/10 blur-3xl" />

          <div className="relative flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500/15 via-emerald-500/15 to-violet-500/15">
              <Sparkles className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>

            <h2 className="font-heading text-xl font-bold text-foreground">
              Overall Career Profile
            </h2>
          </div>

          <p className="relative mt-5 whitespace-pre-wrap font-sans leading-8 text-muted-foreground">
            {profile?.overall_summary ||
              "Complete assessments to build your overall career profile."}
          </p>
        </div>

        {/* CURRENT SELECTION */}
        {profile?.selected_career && (
          <div className="mt-6 rounded-2xl border border-blue-500/20 bg-gradient-to-br from-blue-500/10 via-emerald-500/10 to-violet-500/10 p-6 transition-colors duration-300">
            <p className="font-sans text-sm font-semibold text-blue-700 dark:text-blue-300">
              Currently Selected Career
            </p>

            <h2 className="mt-1 font-heading text-xl font-bold text-foreground">
              {profile.selected_career}
            </h2>
          </div>
        )}

        {/* EMPTY STATE */}
        {recommendations.length === 0 && (
          <div className="relative mt-10 overflow-hidden rounded-3xl border border-border bg-card p-8 text-center shadow-sm sm:p-10">
            <div className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-violet-500/10 blur-3xl" />

            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500/15 via-emerald-500/15 to-violet-500/15">
              <Briefcase className="h-8 w-8 text-blue-600 dark:text-blue-400" />
            </div>

            <h2 className="mt-5 font-heading text-2xl font-bold text-foreground">
              No Career Recommendations Yet
            </h2>

            <p className="mx-auto mt-3 max-w-lg font-sans leading-relaxed text-muted-foreground">
              Complete more assessments to unlock personalized career
              recommendations.
            </p>

            <Button
              onClick={() => router.push("/dashboard/assessments")}
              variant="primary"
              size="lg"
              className="mt-8"
            >
              Go To Assessments
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        )}

        {/* CAREER RECOMMENDATIONS */}
        {recommendations.length > 0 && (
          <div className="mt-10 grid gap-6 lg:grid-cols-2 xl:gap-8">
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

              const isSelected =
                profile?.selected_career === career.career;

              return (
                <article
                  key={`${career.career}-${index}`}
                  className="group relative overflow-hidden rounded-3xl border border-border bg-card p-6 shadow-[0_2px_12px_rgba(30,41,59,0.06)] transition-[border-color,box-shadow] duration-500 hover:border-violet-500/30 hover:shadow-[0_10px_28px_-12px_rgba(37,99,235,0.16)] dark:shadow-[0_4px_16px_rgba(0,0,0,0.12)] dark:hover:shadow-[0_8px_24px_-10px_rgba(0,0,0,0.3)] sm:p-8"
                >
                  <div className="pointer-events-none absolute -right-8 -top-8 h-36 w-36 rounded-full bg-gradient-to-br from-blue-500/10 via-emerald-500/10 to-violet-500/10 opacity-60 blur-3xl transition-opacity duration-500 group-hover:opacity-100" />

                  <div className="relative flex items-start justify-between gap-4">
                    <div>
                      <h2 className="font-heading text-2xl font-bold text-foreground">
                        {career.career}
                      </h2>

                      <p className="mt-2 font-sans text-sm text-muted-foreground">
                        AI Career Match
                      </p>
                    </div>

                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500/15 via-emerald-500/10 to-violet-500/15">
                      <Briefcase className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                    </div>
                  </div>

                  {/* CONFIDENCE */}
                  <div className="relative mt-8">
                    <div className="mb-3 flex justify-between">
                      <span className="font-sans text-sm font-semibold text-foreground">
                        Confidence
                      </span>

                      <span className="font-sans text-sm font-bold text-blue-700 dark:text-blue-300">
                        {confidence}%
                      </span>
                    </div>

                    <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-blue-600 via-emerald-500 to-violet-600 transition-[width] duration-700 ease-out"
                        style={{ width: `${confidence}%` }}
                      />
                    </div>
                  </div>

                  {/* RECOMMENDED BY */}
                  <div className="relative mt-8">
                    <h3 className="font-heading text-base font-bold text-foreground">
                      Recommended By
                    </h3>

                    <div className="mt-4 flex flex-wrap gap-3">
                      {recommendedBy.length > 0 ? (
                        recommendedBy.map((item, itemIndex) => (
                          <span
                            key={`${item}-${itemIndex}`}
                            className="rounded-full border border-blue-500/15 bg-gradient-to-br from-blue-500/10 via-emerald-500/10 to-violet-500/10 px-4 py-2 font-sans text-sm font-medium text-foreground"
                          >
                            {item}
                          </span>
                        ))
                      ) : (
                        <span className="font-sans text-sm text-muted-foreground">
                          Assessment sources not available.
                        </span>
                      )}
                    </div>
                  </div>

                  {/* REASON */}
                  <div className="relative mt-8">
                    <h3 className="font-heading text-base font-bold text-foreground">
                      Why this career?
                    </h3>

                    <p className="mt-3 font-sans leading-7 text-muted-foreground">
                      {career.reason ||
                        "No additional explanation available."}
                    </p>
                  </div>

                  {/* CAREER ACTION */}
                  <Button
                    onClick={() => {
                      if (isSelected) {
                        router.push("/dashboard/career-journey");
                        return;
                      }

                      setErrorMessage("");
                      setSelectedCareer(career);
                      setShowModal(true);
                    }}
                    disabled={saving}
                    variant={isSelected ? "default" : "primary"}
                    className="relative mt-8 w-full"
                  >
                    {isSelected ? "View Career Journey" : "Choose Career"}

                    <ArrowRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
                  </Button>
                </article>
              );
            })}
          </div>
        )}

        {/* CONFIRMATION MODAL */}
        {showModal && selectedCareer && (
          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 px-4 py-8 backdrop-blur-sm">
            <div className="w-full max-w-lg rounded-3xl border border-border bg-card p-6 text-foreground shadow-2xl shadow-black/20 sm:p-8">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-heading text-2xl font-bold text-foreground">
                    Choose {selectedCareer.career}?
                  </h2>

                  <p className="mt-2 font-sans leading-7 text-muted-foreground">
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

                <Button
                  onClick={() => setShowModal(false)}
                  disabled={saving}
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Close confirmation"
                >
                  <X className="h-6 w-6" />
                </Button>
              </div>

              <div className="mt-10 flex flex-wrap justify-end gap-3">
                <Button
                  onClick={() => setShowModal(false)}
                  disabled={saving}
                  variant="outline"
                  size="lg"
                >
                  Cancel
                </Button>

                <Button
                  onClick={chooseCareer}
                  disabled={saving}
                  variant="primary"
                  size="lg"
                >
                  <CheckCircle2 className="h-5 w-5" />

                  {saving ? "Generating Journey..." : "Generate Journey"}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}