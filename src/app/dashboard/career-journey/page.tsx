
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

import {
  Briefcase,
  CheckCircle2,
  Circle,
  Clock3,
  Trophy,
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

        const { data, error } = await supabase
          .from("journeys")
          .select("*")
          .eq("user_id", user.id)
          .eq("status", "active")
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle();

        if (error) throw error;

        if (cancelled) return;

        if (data) {
          const savedRoadmap = Array.isArray(data.roadmap)
            ? data.roadmap
            : [];

          const normalizedRoadmap = savedRoadmap.map(
            (step: any) => ({
              ...step,
              resources: Array.isArray(step.resources)
                ? step.resources
                : [],
              completed: step.completed === true,
            })
          );

          setJourney({
            ...data,
            roadmap: normalizedRoadmap,
            total_steps:
              data.total_steps ?? normalizedRoadmap.length,
            completed_steps: normalizedRoadmap.filter(
              (step: RoadmapStep) => step.completed
            ).length,
          });

          setRoadmap(normalizedRoadmap);
        } else {
          setJourney(null);
          setRoadmap([]);
        }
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

      // Update the UI only after the database confirms the save.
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

  const totalSteps = journey
    ? journey.total_steps ?? roadmap.length
    : 0;

  const completedSteps = journey
    ? roadmap.filter((step) => step.completed).length
    : 0;

  const progress =
    totalSteps > 0
      ? Math.min(100, Math.round((completedSteps / totalSteps) * 100))
      : 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <p className="text-zinc-500">
          Loading your career journey...
        </p>
      </div>
    );
  }

  if (errorMessage && !journey) {
    return (
      <div className="max-w-4xl mx-auto py-16 px-6 text-center">
        <p role="alert" className="text-red-600 font-medium">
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

  if (!journey) {
    return (
      <div className="max-w-4xl mx-auto py-16 text-center">
        <Briefcase className="mx-auto w-14 h-14 text-zinc-400" />

        <h1 className="text-3xl font-bold mt-6">
          No Journey Yet
        </h1>

        <p className="text-zinc-500 mt-4">
          Choose a career from Career Explorer to generate your
          personalized roadmap.
        </p>

        <button
          onClick={() => router.push("/dashboard/career-explorer")}
          className="mt-7 px-6 py-3 rounded-xl bg-indigo-600 text-white font-semibold"
        >
          Explore Careers
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">

      {/* HEADER */}
      <div>
        <h1 className="text-4xl font-bold">
          Career Journey
        </h1>

        <p className="text-zinc-500 mt-3">
          Your personalized roadmap towards becoming a
          <span className="font-semibold text-zinc-900">
            {" "}{journey.career}
          </span>
        </p>
      </div>

      {/* ERROR FEEDBACK */}
      {errorMessage && (
        <div
          role="alert"
          className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-6 py-4 text-red-700"
        >
          {errorMessage}
        </div>
      )}

      {/* PROGRESS */}
      <div className="mt-10 bg-white rounded-3xl border border-zinc-200 p-8 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold">
              Overall Progress
            </h2>

            <p className="text-zinc-500 mt-2">
              {completedSteps} of {totalSteps} steps completed
            </p>
          </div>

          <div className="flex items-center gap-2 text-indigo-600 font-bold text-3xl">
            <Trophy className="w-8 h-8" />
            {progress}%
          </div>
        </div>

        <div className="mt-8 h-4 bg-zinc-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-indigo-600 to-violet-600 transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* ROADMAP */}
      {roadmap.length === 0 ? (
        <div className="mt-10 bg-white rounded-3xl border border-zinc-200 p-8 text-center">
          <p className="text-zinc-500">
            This journey doesn't have any roadmap steps yet.
          </p>
        </div>
      ) : (
        <div className="mt-10 space-y-6">
          {roadmap.map((step, index) => (
            <div
              key={index}
              className={`rounded-3xl border p-7 transition shadow-sm ${
                step.completed
                  ? "bg-green-50 border-green-200"
                  : "bg-white border-zinc-200"
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
                <div className="flex gap-4">
                  {step.completed ? (
                    <CheckCircle2 className="text-green-600 mt-1 w-6 h-6 shrink-0" />
                  ) : (
                    <Circle className="text-zinc-400 mt-1 w-6 h-6 shrink-0" />
                  )}

                  <div>
                    <h2 className="text-xl font-semibold">
                      {step.title}
                    </h2>

                    <p className="text-zinc-600 mt-3 leading-7">
                      {step.description}
                    </p>

                    <div className="flex items-center gap-2 mt-5 text-zinc-500">
                      <Clock3 className="w-4 h-4" />
                      {step.duration}
                    </div>

                    {/* RESOURCES */}
                    {step.resources.length > 0 && (
                      <div className="mt-6">
                        <h3 className="font-semibold text-zinc-900">
                          Resources
                        </h3>

                        <ul className="list-disc pl-6 mt-3 space-y-2 text-zinc-600">
                          {step.resources.map(
                            (resource, resourceIndex) => (
                              <li key={resourceIndex}>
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
                  <button
                    onClick={() => completeStep(index)}
                    disabled={savingStep !== null}
                    className="shrink-0 bg-gradient-to-r from-indigo-600 to-violet-600 text-white px-5 py-3 rounded-xl font-semibold hover:opacity-90 transition disabled:opacity-50"
                  >
                    {savingStep === index
                      ? "Saving..."
                      : "Mark Complete"}
                  </button>
                ) : (
                  <div className="flex items-center gap-2 text-green-700 font-semibold bg-green-100 px-4 py-2 rounded-xl shrink-0">
                    <CheckCircle2 className="w-5 h-5" />
                    Completed
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}