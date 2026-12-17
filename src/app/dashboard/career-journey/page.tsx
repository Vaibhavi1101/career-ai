"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";

import {
  Briefcase,
  CheckCircle2,
  Circle,
  Clock3,
  Trophy,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

type RoadmapStep = {
  title: string;
  description: string;
  duration: string;
  resources: string[];
  completed: boolean;
};

type Journey = {
  id: string;
  user_id: string;
  career: string;
  roadmap: RoadmapStep[];
  completed_steps: number;
  total_steps: number;
  status: string;
};

export default function CareerJourneyPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [journey, setJourney] = useState<Journey | null>(null);
  const [roadmap, setRoadmap] = useState<RoadmapStep[]>([]);
  const [savingStep, setSavingStep] = useState<number | null>(null);

  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [changedFields, setChangedFields] = useState<string[]>([]);
  const [updatingJourney, setUpdatingJourney] = useState(false);

  async function loadJourney(journeyId: string, userId: string) {
    const { data, error } = await supabase
      .from("journeys")
      .select("*")
      .eq("id", journeyId)
      .eq("user_id", userId)
      .single();

    if (error) throw error;
    if (!data) throw new Error("Your career journey could not be found.");

    const savedRoadmap = Array.isArray(data.roadmap)
      ? data.roadmap
      : [];

    const normalizedRoadmap: RoadmapStep[] = savedRoadmap.map(
      (step: any) => ({
        ...step,
        resources: Array.isArray(step.resources)
          ? step.resources
          : [],
        completed: step.completed === true,
      })
    );

    const normalizedJourney: Journey = {
      ...data,
      roadmap: normalizedRoadmap,
      total_steps: data.total_steps ?? normalizedRoadmap.length,
      completed_steps: normalizedRoadmap.filter(
        (step) => step.completed
      ).length,
    };

    setJourney(normalizedJourney);
    setRoadmap(normalizedRoadmap);
  }

  useEffect(() => {
    let cancelled = false;

    async function fetchJourney() {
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

        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession();

        if (sessionError) throw sessionError;

        if (!session) {
          router.replace("/login");
          return;
        }

        const response = await fetch("/api/generate-roadmap", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({ action: "check" }),
        });

        const result = await response.json();

        if (cancelled) return;

        if (!response.ok) {
          if (
            response.status === 400 &&
            result.error?.includes("Choose a career")
          ) {
            setJourney(null);
            setRoadmap([]);
            return;
          }

          throw new Error(
            result.error || "Unable to check your career journey."
          );
        }

        if (!result.journeyId) {
          setJourney(null);
          setRoadmap([]);
          return;
        }

        await loadJourney(result.journeyId, user.id);

        if (cancelled) return;

        setUpdateAvailable(result.updateAvailable === true);
        setChangedFields(
          Array.isArray(result.changedFields)
            ? result.changedFields
            : []
        );
      } catch (error: any) {
        console.error("Career Journey loading error:", error);

        if (!cancelled) {
          setErrorMessage(
            error?.message ||
              "Unable to load your career journey. Please try again."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchJourney();

    return () => {
      cancelled = true;
    };
  }, [router]);

  async function completeStep(index: number) {
    if (!journey || savingStep !== null) return;

    const currentStep = roadmap[index];

    if (!currentStep || currentStep.completed) return;

    setSavingStep(index);
    setErrorMessage("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        router.replace("/login");
        throw new Error("Your session has expired. Please log in again.");
      }

      if (user.id !== journey.user_id) {
        throw new Error("You are not authorized to update this journey.");
      }

      const updatedRoadmap = roadmap.map((step, stepIndex) =>
        stepIndex === index
          ? { ...step, completed: true }
          : step
      );

      const completedSteps = updatedRoadmap.filter(
        (step) => step.completed
      ).length;

      const { data, error } = await supabase
        .from("journeys")
        .update({
          roadmap: updatedRoadmap,
          completed_steps: completedSteps,
        })
        .eq("id", journey.id)
        .eq("user_id", user.id)
        .eq("status", "active")
        .select("id")
        .single();

      if (error) throw error;

      if (!data) {
        throw new Error(
          "The journey could not be updated. Please refresh and try again."
        );
      }

      setRoadmap(updatedRoadmap);

      setJourney((previous) =>
        previous
          ? {
              ...previous,
              roadmap: updatedRoadmap,
              completed_steps: completedSteps,
            }
          : previous
      );
    } catch (error: any) {
      console.error("Career Journey progress error:", error);

      setErrorMessage(
        error?.message ||
          "Unable to save your progress. Please try again."
      );
    } finally {
      setSavingStep(null);
    }
  }

  async function updateCareerJourney() {
    if (!journey || updatingJourney) return;

    const confirmed = window.confirm(
      "Generate an updated roadmap using your current profile? Your existing journey and completed steps will be preserved in your journey history."
    );

    if (!confirmed) return;

    setUpdatingJourney(true);
    setErrorMessage("");

    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError) throw sessionError;

      if (!session) {
        router.replace("/login");
        return;
      }

      const response = await fetch("/api/generate-roadmap", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ action: "update" }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Unable to generate your updated journey."
        );
      }

      if (!result.journeyId) {
        throw new Error("The updated journey was not returned.");
      }

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        router.replace("/login");
        throw new Error("Your session has expired. Please log in again.");
      }

      await loadJourney(result.journeyId, user.id);

      setUpdateAvailable(false);
      setChangedFields([]);
    } catch (error: any) {
      console.error("Career Journey update error:", error);

      setErrorMessage(
        error?.message ||
          "Unable to update your career journey. Please try again."
      );
    } finally {
      setUpdatingJourney(false);
    }
  }

  const totalSteps = journey
    ? journey.total_steps ?? roadmap.length
    : 0;

  const completedSteps = journey
    ? roadmap.filter((step) => step.completed).length
    : 0;

  const progress =
    totalSteps > 0
      ? Math.min(
          100,
          Math.round((completedSteps / totalSteps) * 100)
        )
      : 0;

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center px-4">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600 dark:border-blue-950 dark:border-t-blue-400" />
          <p className="font-sans text-sm text-muted-foreground">
            Loading your career journey...
          </p>
        </div>
      </div>
    );
  }

  if (errorMessage && !journey) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6">
        <p role="alert" className="font-sans font-medium text-red-600 dark:text-red-400">
          {errorMessage}
        </p>

        <Button
          onClick={() => window.location.reload()}
          size="lg"
          className="mt-6"
        >
          Try Again
        </Button>
      </div>
    );
  }

  if (!journey) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-100 via-emerald-100 to-violet-100 text-blue-700 dark:from-blue-950 dark:via-emerald-950 dark:to-violet-950 dark:text-blue-300">
          <Briefcase className="h-8 w-8" />
        </div>

        <h1 className="mt-6 font-heading text-3xl font-bold text-foreground">
          No Journey Yet
        </h1>

        <p className="mx-auto mt-4 max-w-lg font-sans leading-7 text-muted-foreground">
          Choose a career from Career Explorer to generate your
          personalized roadmap.
        </p>

        <Button
          variant="primary"
          onClick={() => router.push("/dashboard/career-explorer")}
          size="lg"
          className="mt-7"
        >
          Explore Careers
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">

      {/* HEADER */}
      <div>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 via-emerald-600 to-violet-600 text-white shadow-sm">
            <Briefcase className="h-5 w-5" />
          </div>

          <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Career Journey
          </h1>
        </div>

        <p className="mt-3 max-w-3xl font-sans text-sm leading-6 text-muted-foreground sm:text-base">
          Your personalized roadmap towards becoming a{" "}
          <span className="font-semibold text-foreground">
            {journey.career}
          </span>
        </p>
      </div>

      {/* ERROR FEEDBACK */}
      {errorMessage && (
        <div
          role="alert"
          className="mt-6 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-4 text-sm text-red-700 transition-colors dark:border-red-900/70 dark:bg-red-950/30 dark:text-red-300 sm:px-6"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <p className="font-sans leading-6">{errorMessage}</p>
        </div>
      )}

      {/* PROFILE CHANGE NOTICE */}
      {updateAvailable && (
        <div
          role="status"
          className="mt-8 rounded-3xl border border-blue-200 bg-blue-50/80 p-5 transition-colors dark:border-blue-900/70 dark:bg-blue-950/30 sm:p-6"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700 dark:bg-blue-900/60 dark:text-blue-300">
              <AlertCircle className="h-6 w-6" />
            </div>

            <div className="min-w-0 flex-1">
              <h2 className="font-heading text-lg font-bold text-blue-950 dark:text-blue-200">
                Your profile has changed
              </h2>

              <p className="mt-2 font-sans text-sm leading-6 text-blue-900 dark:text-blue-100/80">
                Some of your profile information is different
                from when this roadmap was created. You can
                continue with your current journey or generate
                an updated roadmap.
              </p>

              {changedFields.length > 0 && (
                <div className="mt-4">
                  <p className="font-sans text-sm font-semibold text-blue-950 dark:text-blue-200">
                    Changes detected:
                  </p>

                  <ul className="mt-2 list-disc space-y-1 pl-5 font-sans text-sm text-blue-900 dark:text-blue-100/80">
                    {changedFields.map((field) => (
                      <li key={field}>{field}</li>
                    ))}
                  </ul>
                </div>
              )}

              <Button
                variant="primary"
                onClick={updateCareerJourney}
                disabled={updatingJourney}
                size="lg"
                className="mt-5 w-full sm:w-auto"
              >
                <RefreshCw
                  className={`h-4 w-4 ${
                    updatingJourney ? "animate-spin" : ""
                  }`}
                />
                {updatingJourney ? "Updating Journey..." : "Update My Journey"}
              </Button>

              <p className="mt-3 font-sans text-xs leading-5 text-blue-800 dark:text-blue-200/70">
                Your existing journey and its completed steps
                will remain in your journey history.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* PROGRESS */}
      <section className="mt-8 rounded-3xl border border-border bg-card p-5 shadow-[0_2px_12px_rgba(30,41,59,0.05)] transition-colors duration-300 dark:shadow-[0_4px_16px_rgba(0,0,0,0.16)] sm:mt-10 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-heading text-xl font-bold text-card-foreground sm:text-2xl">
              Overall Progress
            </h2>

            <p className="mt-2 font-sans text-sm text-muted-foreground sm:text-base">
              {completedSteps} of {totalSteps} steps completed
            </p>
          </div>

          <div className="flex items-center gap-2 self-start text-blue-700 dark:text-blue-300 sm:self-center">
            <Trophy className="h-7 w-7 sm:h-8 sm:w-8" />
            <span className="font-heading text-3xl font-bold tabular-nums">
              {progress}%
            </span>
          </div>
        </div>

        <div
          className="mt-6 h-3 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800 sm:mt-8 sm:h-4"
          role="progressbar"
          aria-label="Career journey completion"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-600 via-emerald-500 to-violet-600 transition-all duration-700 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </section>

      {/* ROADMAP */}
      {roadmap.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-border bg-card p-6 text-center sm:mt-10 sm:p-8">
          <p className="font-sans text-sm text-muted-foreground">
            This journey doesn't have any roadmap steps yet.
          </p>
        </div>
      ) : (
        <div className="mt-8 space-y-5 sm:mt-10 sm:space-y-6">
          {roadmap.map((step, index) => (
            <article
              key={index}
              className={`rounded-3xl border p-5 shadow-[0_2px_12px_rgba(30,41,59,0.04)] transition-colors duration-300 dark:shadow-[0_4px_16px_rgba(0,0,0,0.14)] sm:p-7 ${
                step.completed
                  ? "border-emerald-200 bg-emerald-50/80 dark:border-emerald-900/70 dark:bg-emerald-950/25"
                  : "border-border bg-card"
              }`}
            >
              <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between md:gap-6">
                <div className="flex min-w-0 gap-3 sm:gap-4">
                  {step.completed ? (
                    <CheckCircle2 className="mt-1 h-6 w-6 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Circle className="mt-1 h-6 w-6 shrink-0 text-muted-foreground" />
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-sans text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Step {index + 1}
                      </span>

                      {step.completed && (
                        <span className="rounded-full border border-emerald-200 bg-emerald-100 px-2.5 py-1 font-sans text-xs font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300">
                          Completed
                        </span>
                      )}
                    </div>

                    <h2 className="mt-2 font-heading text-lg font-bold leading-snug text-card-foreground sm:text-xl">
                      {step.title}
                    </h2>

                    <p className="mt-3 font-sans text-sm leading-7 text-muted-foreground sm:text-base">
                      {step.description}
                    </p>

                    <div className="mt-5 flex flex-wrap items-center gap-2 font-sans text-sm text-muted-foreground">
                      <Clock3 className="h-4 w-4 shrink-0" />
                      <span>{step.duration}</span>
                    </div>

                    {step.resources.length > 0 && (
                      <div className="mt-6 border-t border-border/70 pt-5">
                        <h3 className="font-heading text-sm font-bold text-card-foreground sm:text-base">
                          Resources
                        </h3>

                        <ul className="mt-3 list-disc space-y-2 pl-5 font-sans text-sm leading-6 text-muted-foreground">
                          {step.resources.map(
                            (resource, resourceIndex) => (
                              <li
                                key={resourceIndex}
                                className="break-words pl-1"
                              >
                                {resource}
                              </li>
                            )
                          )}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>

                {!step.completed ? (
                  <Button
                    variant="default"
                    onClick={() => completeStep(index)}
                    disabled={savingStep !== null}
                    className="w-full shrink-0 md:w-auto"
                  >
                    {savingStep === index ? "Saving..." : "Mark Complete"}
                  </Button>
                ) : (
                  <div className="flex w-fit shrink-0 items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-100 px-4 py-2 font-sans text-sm font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
                    <CheckCircle2 className="h-5 w-5" />
                    Completed
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}