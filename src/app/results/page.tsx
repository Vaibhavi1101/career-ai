"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import {
  Brain,
  Sparkles,
  TrendingUp,
  Target,
  ChevronRight,
  CheckCircle2,
  GraduationCap,
  BookOpen,
} from "lucide-react";

type AssessmentRecord = {
  id: string;
  user_id: string;
  domain: string;
  test_type: string;
  answers: unknown;
  traits: string[];
  created_at: string;
};

type AssessmentReport = {
  personalitySummary?: string;
  strengths?: string[];
  careerMatches?: string[];
  growthAreas?: string[];
  workStyle?: string;
  certifications?: string[];
  exams?: string[];
};

async function readJsonResponse(response: Response, action: string) {
  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      payload?.error || payload?.message || `${action} failed (${response.status}).`
    );
  }

  if (!payload || typeof payload !== "object") {
    throw new Error(`${action} returned an invalid response.`);
  }

  return payload;
}

function ResultsContent() {
  const startedRuns = useRef(new Set<string>());
  const [retryCount, setRetryCount] = useState(0);
  const [assessment, setAssessment] = useState<AssessmentRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [aiReport, setAiReport] = useState<AssessmentReport | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  const searchParams = useSearchParams();
  const reportId = searchParams.get("id");
  const assessmentId = searchParams.get("assessmentId");

  useEffect(() => {
    const runKey = reportId ?? assessmentId ?? "latest-or-pending";

    if (startedRuns.current.has(runKey)) return;
    startedRuns.current.add(runKey);

    const updateAggregatedProfile = async (
      userId: string,
      refreshCareerRecommendations = false
    ) => {
      const { data: currentProfile, error: currentProfileError } =
        await supabase
          .from("profiles")
          .select("overall_summary, career_recommendations")
          .eq("id", userId)
          .single();

      if (currentProfileError || !currentProfile) {
        console.error(
          "Could not load profile for aggregation:",
          currentProfileError
        );
        return;
      }

      const needsOverallSummary =
        !currentProfile.overall_summary?.trim();

      const { data: reports, error: reportsError } = await supabase
        .from("reports")
        .select("report")
        .eq("user_id", userId);

      if (reportsError) {
        console.error(
          "Could not load reports for profile aggregation:",
          reportsError
        );
        return;
      }

      const summaries = (reports || [])
        .map((item: { report: AssessmentReport | null }) =>
          item.report?.personalitySummary
        )
        .filter(
          (summary): summary is string =>
            typeof summary === "string" && Boolean(summary.trim())
        );

      if (summaries.length > 0 && needsOverallSummary) {
        try {
          const {
            data: { session },
          } = await supabase.auth.getSession();

          if (!session?.access_token || session.user.id !== userId) {
            throw new Error("Your session has expired. Please log in again.");
          }

          const response = await fetch("/api/generate-overall-profile", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${session.access_token}`,
            },
            body: JSON.stringify({}),
          });

          const data = await readJsonResponse(
            response,
            "Overall profile generation"
          );

          if (typeof data.summary === "string" && data.summary.trim()) {
            const { error } = await supabase
              .from("profiles")
              .update({ overall_summary: data.summary })
              .eq("id", userId);

            if (error) console.error("Could not save overall profile:", error);
          }
        } catch (error) {
          console.error("Overall profile update failed:", error);
        }
      }

      if (refreshCareerRecommendations) {
        try {
          const {
            data: { session },
          } = await supabase.auth.getSession();

          if (!session?.access_token || session.user.id !== userId) {
            throw new Error("Your session has expired. Please log in again.");
          }

          const response = await fetch(
            "/api/generate-career-recommendations",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${session.access_token}`,
              },
              body: JSON.stringify({}),
            }
          );

          const data = await readJsonResponse(
            response,
            "Career recommendation generation"
          );

          if (!Array.isArray(data.recommendations) || !data.recommendations.length) {
            throw new Error("No career recommendations were returned.");
          }

          const { error } = await supabase
            .from("profiles")
            .update({ career_recommendations: data.recommendations })
            .eq("id", userId);

          if (error) {
            console.error("Could not save career recommendations:", error);
          }
        } catch (error) {
          console.error("Career recommendation update failed:", error);
        }
      }
    };

    const generateAndSaveReport = async (
      userId: string,
      record: AssessmentRecord
    ) => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.access_token || session.user.id !== userId) {
        throw new Error("Your session has expired. Please log in again.");
      }

      const response = await fetch("/api/generate-report", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          answers: record.answers,
          domain: record.domain,
          traits: record.traits,
          testType: record.test_type,
        }),
      });

      const reportData = await readJsonResponse(
        response,
        "Assessment report generation"
      );

      if (
        typeof reportData.personalitySummary !== "string" ||
        !Array.isArray(reportData.careerMatches)
      ) {
        throw new Error(
          "The AI returned an incomplete assessment report. Please try again."
        );
      }

      let savedReport: any = null;

      const { data: insertedReport, error: saveError } = await supabase
        .from("reports")
        .insert({
          user_id: userId,
          assessment_id: record.id,
          report: reportData,
        })
        .select("*")
        .single();

      if (saveError?.code === "23505") {
        const { data: existingReport, error: lookupError } = await supabase
          .from("reports")
          .select("*")
          .eq("assessment_id", record.id)
          .eq("user_id", userId)
          .single();

        if (lookupError || !existingReport) {
          throw new Error(
            "A report already exists, but we couldn't retrieve it. Please refresh the page."
          );
        }

        savedReport = existingReport;
      } else if (saveError || !insertedReport) {
        console.error("Report save failed:", saveError);
        throw new Error(
          saveError?.message || "Could not save your assessment report."
        );
      } else {
        savedReport = insertedReport;
      }

      setAssessment(record);
      setAiReport(savedReport.report as AssessmentReport);
      await updateAggregatedProfile(userId, true);
    };

    const fetchAssessment = async () => {
      setLoading(true);
      setErrorMessage("");

      try {
        const { data: authData, error: authError } =
          await supabase.auth.getUser();

        if (authError) throw authError;

        const user = authData.user;

        if (!user) {
          throw new Error(
            "Please log in to view or generate your assessment report."
          );
        }

        // Historical reports are display-only.
        if (reportId) {
          const { data: reportRecord, error: reportError } = await supabase
            .from("reports")
            .select("*")
            .eq("id", reportId)
            .eq("user_id", user.id)
            .single();

          if (reportError || !reportRecord) {
            throw new Error("We couldn't find that report in your account.");
          }

          const { data: assessmentRecord, error: assessmentError } =
            await supabase
              .from("assessments")
              .select("*")
              .eq("id", reportRecord.assessment_id)
              .eq("user_id", user.id)
              .single();

          if (assessmentError || !assessmentRecord) {
            throw new Error(
              "The assessment linked to this report could not be found."
            );
          }

          setAssessment(assessmentRecord as AssessmentRecord);
          setAiReport(reportRecord.report as AssessmentReport);
          await updateAggregatedProfile(user.id);
          return;
        }

        // Specific saved assessment.
        if (assessmentId) {
          const { data: assessmentRecord, error: assessmentError } =
            await supabase
              .from("assessments")
              .select("*")
              .eq("id", assessmentId)
              .eq("user_id", user.id)
              .single();

          if (assessmentError || !assessmentRecord) {
            throw new Error(
              "We couldn't find that assessment in your account."
            );
          }

          const savedAssessment = assessmentRecord as AssessmentRecord;

          const { data: existingReport, error: existingReportError } =
            await supabase
              .from("reports")
              .select("*")
              .eq("assessment_id", savedAssessment.id)
              .eq("user_id", user.id)
              .maybeSingle();

          if (existingReportError) throw existingReportError;

          if (existingReport) {
            setAssessment(savedAssessment);
            setAiReport(existingReport.report as AssessmentReport);
            await updateAggregatedProfile(user.id);
          } else {
            await generateAndSaveReport(user.id, savedAssessment);
          }

          return;
        }

        // Pending assessment after login.
        const pendingValue = localStorage.getItem("pendingAssessment");

        if (pendingValue) {
          let pending: {
            answers: unknown;
            traits: string[];
            domain: string;
            testType: string;
            assessmentId?: string;
          };

          try {
            pending = JSON.parse(pendingValue);
          } catch {
            localStorage.removeItem("pendingAssessment");
            throw new Error(
              "Your saved assessment data is invalid. Please retake the assessment."
            );
          }

          if (
            !pending.answers ||
            !Array.isArray(pending.traits) ||
            !pending.domain ||
            !pending.testType
          ) {
            throw new Error(
              "Your saved assessment is incomplete. Please retake the assessment."
            );
          }

          let assessmentRecord: AssessmentRecord | null = null;

          if (pending.assessmentId) {
            const { data, error: lookupError } = await supabase
              .from("assessments")
              .select("*")
              .eq("id", pending.assessmentId)
              .eq("user_id", user.id)
              .single();

            if (!lookupError && data) {
              assessmentRecord = data as AssessmentRecord;
            }
          }

          if (!assessmentRecord) {
            const { data, error: insertError } = await supabase
              .from("assessments")
              .insert({
                user_id: user.id,
                domain: pending.domain,
                test_type: pending.testType,
                answers: pending.answers,
                traits: pending.traits,
              })
              .select("*")
              .single();

            if (insertError || !data) {
              throw new Error(
                insertError?.message || "Could not save your assessment."
              );
            }

            assessmentRecord = data as AssessmentRecord;
            pending.assessmentId = assessmentRecord.id;
            localStorage.setItem("pendingAssessment", JSON.stringify(pending));
          }

          const { data: existingReport, error: existingReportError } =
            await supabase
              .from("reports")
              .select("*")
              .eq("assessment_id", assessmentRecord.id)
              .eq("user_id", user.id)
              .maybeSingle();

          if (existingReportError) throw existingReportError;

          if (existingReport) {
            setAssessment(assessmentRecord);
            setAiReport(existingReport.report as AssessmentReport);
            await updateAggregatedProfile(user.id);
          } else {
            await generateAndSaveReport(user.id, assessmentRecord);
          }

          localStorage.removeItem("pendingAssessment");
          return;
        }

        // Latest saved assessment.
        const { data: latestAssessment, error: assessmentError } =
          await supabase
            .from("assessments")
            .select("*")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle();

        if (assessmentError) throw assessmentError;

        if (!latestAssessment) {
          throw new Error(
            "No completed assessment was found. Please take an assessment first."
          );
        }

        const record = latestAssessment as AssessmentRecord;

        const { data: existingReport, error: existingReportError } =
          await supabase
            .from("reports")
            .select("*")
            .eq("assessment_id", record.id)
            .eq("user_id", user.id)
            .maybeSingle();

        if (existingReportError) throw existingReportError;

        if (existingReport) {
          setAssessment(record);
          setAiReport(existingReport.report as AssessmentReport);
          await updateAggregatedProfile(user.id);
        } else {
          await generateAndSaveReport(user.id, record);
        }
      } catch (fetchError) {
        console.error("Results page error:", fetchError);
        startedRuns.current.delete(runKey);

        setErrorMessage(
          fetchError instanceof Error
            ? fetchError.message
            : "Something went wrong while preparing your report."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAssessment();
  }, [reportId, assessmentId, retryCount]);

  if (loading) {
    return (
      <div className="motion-smooth flex min-h-screen items-center justify-center bg-background px-6 transition-colors duration-500">
        <div className="text-center">
          <div className="mx-auto mb-6 h-14 w-14 animate-spin rounded-full border-4 border-blue-500/20 border-t-violet-600" />
          <p className="font-heading text-2xl font-bold text-foreground">
            Generating AI Career Report...
          </p>
          <p className="mt-3 font-sans text-muted-foreground">
            Analyzing your assessment and preparing your insights.
          </p>
        </div>
      </div>
    );
  }

  if (errorMessage) {
    return (
      <>
        <Navbar />
        <main className="motion-smooth flex min-h-screen items-center justify-center bg-background px-6 py-16 transition-colors duration-500">
          <div className="w-full max-w-xl rounded-3xl border border-border bg-card p-8 text-center shadow-xl sm:p-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-500/10">
              <Target className="h-8 w-8 text-red-600 dark:text-red-400" />
            </div>

            <h1 className="mt-6 font-heading text-3xl font-bold text-foreground">
              Unable to Prepare Your Report
            </h1>

            <p className="mt-4 font-sans leading-relaxed text-muted-foreground">
              {errorMessage}
            </p>

            <button
              type="button"
              onClick={() => {
                setErrorMessage("");
                setLoading(true);
                setRetryCount((count) => count + 1);
              }}
              className="mt-8 rounded-xl bg-gradient-to-r from-blue-700 to-violet-800 px-8 py-4 font-sans font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:brightness-110"
            >
              Try Again
            </button>

            <div className="mt-5">
              <Link
                href="/dashboard"
                className="font-sans font-medium text-blue-600 transition-colors duration-300 hover:text-violet-600 hover:underline dark:text-blue-400 dark:hover:text-violet-400"
              >
                Return to Dashboard
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="motion-smooth min-h-screen bg-background px-4 py-10 text-foreground transition-colors duration-500 sm:px-6 sm:py-14">
        <div className="mx-auto max-w-7xl">

          {/* HERO */}
          <section className="text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-500/10 px-5 py-2.5 font-sans text-sm font-semibold text-blue-700 transition-colors duration-300 dark:text-blue-300 sm:gap-3 sm:px-6 sm:py-3">
              <Sparkles className="h-4 w-4 sm:h-5 sm:w-5" />
              {assessment?.domain || "Career Analysis"}
            </div>

            <h1 className="mt-7 font-heading text-3xl font-extrabold leading-tight tracking-tight text-foreground sm:mt-8 sm:text-5xl md:text-6xl">
              Your AI Career
              <br />
              Report is Ready
            </h1>

            <p className="mx-auto mt-5 max-w-3xl font-sans text-base leading-relaxed text-muted-foreground sm:mt-7 sm:text-lg md:text-xl">
              Based on your assessment responses, our AI has identified
              career paths, strengths, learning directions, and future
              opportunities personalized for you.
            </p>

            <p className="mt-5 font-sans text-sm text-muted-foreground sm:mt-6 sm:text-base">
              Assessment completed on{" "}
              {assessment?.created_at
                ? new Date(assessment.created_at).toLocaleDateString()
                : "—"}
            </p>
          </section>

          {/* AI SUMMARY */}
          <section className="mt-12 rounded-3xl border border-border bg-card p-6 shadow-lg shadow-blue-950/5 transition-all duration-500 hover:border-blue-500/20 hover:shadow-xl dark:shadow-black/20 sm:mt-14 sm:p-8 md:rounded-[32px] md:p-10">
            <div className="flex items-center gap-3 font-sans font-semibold text-blue-600 dark:text-blue-400">
              <Brain className="h-5 w-5" />
              <span>AI Personality & Career Insight</span>
            </div>

            <p className="mt-6 font-sans text-base leading-relaxed text-foreground sm:mt-8 sm:text-lg">
              {aiReport?.personalitySummary}
            </p>
          </section>

          {/* REPORT METADATA */}
          <section className="mt-10 grid gap-4 sm:mt-12 sm:grid-cols-2 lg:grid-cols-3 sm:gap-5">
            {[
              {
                label: "Assessment Type",
                value: assessment?.test_type || "Career Assessment",
                icon: BookOpen,
                color: "text-blue-600 dark:text-blue-400",
                surface: "bg-blue-500/10",
              },
              {
                label: "Traits Detected",
                value: String(assessment?.traits?.length || 0),
                icon: Brain,
                color: "text-emerald-600 dark:text-emerald-400",
                surface: "bg-emerald-500/10",
              },
              {
                label: "Report Generated",
                value: "AI Powered",
                icon: Sparkles,
                color: "text-violet-600 dark:text-violet-400",
                surface: "bg-violet-500/10",
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-border bg-card p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-500/25 hover:shadow-md sm:rounded-3xl sm:p-6"
              >
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.surface}`}>
                  <item.icon className={`h-5 w-5 ${item.color}`} />
                </div>
                <p className="mt-4 font-sans text-sm text-muted-foreground sm:mt-5">
                  {item.label}
                </p>
                <h3 className="mt-1.5 font-heading text-xl font-bold text-foreground sm:text-2xl">
                  {item.value}
                </h3>
              </div>
            ))}
          </section>

          {/* DOMINANT TRAITS */}
          {assessment?.traits?.length ? (
            <section className="mt-10 grid gap-4 sm:mt-12 sm:grid-cols-2 lg:grid-cols-3 sm:gap-5">
              {assessment.traits.slice(0, 6).map((trait: string) => (
                <div
                  key={trait}
                  className="rounded-2xl border border-border bg-card p-5 text-center shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-400/40 hover:shadow-md sm:rounded-3xl sm:p-6"
                >
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 transition-transform duration-300 hover:scale-105 sm:h-14 sm:w-14 sm:rounded-2xl">
                    <Brain className="h-6 w-6 text-blue-600 dark:text-blue-400 sm:h-7 sm:w-7" />
                  </div>
                  <h3 className="mt-4 font-heading text-lg font-bold capitalize text-foreground sm:mt-5 sm:text-xl">
                    {trait.replace("_", " ")}
                  </h3>
                </div>
              ))}
            </section>
          ) : null}

          {/* CAREER MATCHES */}
          <section className="mt-12 sm:mt-16">
            <div className="flex items-center gap-3 font-sans font-semibold text-blue-600 dark:text-blue-400">
              <Target className="h-5 w-5" />
              <span>Top Career Matches</span>
            </div>

            <h2 className="mt-3 font-heading text-2xl font-bold text-foreground sm:mt-4 sm:text-3xl md:text-4xl">
              Recommended Career Paths
            </h2>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:mt-8 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">
              {aiReport?.careerMatches?.map((career: string, index: number) => (
                <article
                  key={`${career}-${index}`}
                  className="group rounded-2xl border border-border bg-card p-5 shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:border-blue-500/35 hover:shadow-lg hover:shadow-blue-950/5 dark:hover:shadow-black/20 sm:rounded-3xl sm:p-6"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 transition-all duration-300 group-hover:bg-violet-500/10 sm:h-14 sm:w-14 sm:rounded-2xl">
                    <TrendingUp className="h-6 w-6 text-blue-600 transition-colors duration-300 group-hover:text-violet-600 dark:text-blue-400 dark:group-hover:text-violet-400 sm:h-7 sm:w-7" />
                  </div>

                  <h3 className="mt-5 font-heading text-xl font-bold leading-snug text-foreground transition-colors duration-300 group-hover:text-blue-600 dark:group-hover:text-blue-400 sm:mt-6 sm:text-2xl">
                    {career}
                  </h3>

                  <Link
                    href="/dashboard/career-explorer"
                    className="mt-5 inline-flex items-center gap-2 rounded-lg font-sans text-sm font-bold text-blue-600 transition-all duration-300 hover:gap-3 hover:text-violet-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-4 dark:text-blue-400 dark:hover:text-violet-400 sm:mt-6 sm:text-base"
                  >
                    Explore Career
                    <ChevronRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                  </Link>
                </article>
              ))}
            </div>
          </section>

          {/* STRENGTHS */}
          <section className="mt-12 sm:mt-16">
            <div className="flex items-center gap-3 font-sans font-semibold text-emerald-600 dark:text-emerald-400">
              <Target className="h-5 w-5" />
              <span>Strengths</span>
            </div>

            <h2 className="mb-7 mt-3 font-heading text-2xl font-bold text-foreground sm:mb-8 sm:mt-4 sm:text-3xl md:text-4xl">
              Your Core Strengths
            </h2>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 sm:gap-5">
              {aiReport?.strengths?.length ? (
                aiReport.strengths.map((strength: string, index: number) => (
                  <div
                    key={`${strength}-${index}`}
                    className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-500/35 hover:shadow-md sm:rounded-3xl sm:p-6"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10">
                      <Brain className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    </div>

                    <h3 className="mt-4 font-heading text-lg font-bold text-foreground sm:mt-5 sm:text-xl">
                      {strength}
                    </h3>

                    <p className="mt-2 font-sans text-sm leading-relaxed text-muted-foreground sm:text-base">
                      Core strength identified through your behavioral
                      and career assessment patterns.
                    </p>
                  </div>
                ))
              ) : (
                <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:rounded-3xl sm:p-8">
                  <p className="font-sans text-muted-foreground">
                    No strengths generated yet.
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* GROWTH AREAS */}
          <section className="mt-12 rounded-3xl border border-border bg-card p-6 shadow-lg shadow-blue-950/5 transition-all duration-500 hover:border-rose-500/20 dark:shadow-black/20 sm:mt-16 sm:p-8 md:rounded-[32px] md:p-10">
            <div className="flex items-center gap-3 font-sans font-semibold text-rose-600 dark:text-rose-400">
              <Target className="h-5 w-5" />
              <span>Growth Areas</span>
            </div>

            <div className="mt-7 grid gap-4 sm:mt-8 md:grid-cols-2 sm:gap-5">
              {aiReport?.growthAreas?.map((area: string, index: number) => (
                <div
                  key={`${area}-${index}`}
                  className="flex items-start gap-3 rounded-2xl border border-rose-500/15 bg-rose-500/5 px-4 py-4 transition-all duration-300 hover:border-rose-500/30 hover:bg-rose-500/10 sm:gap-4 sm:px-5 sm:py-5"
                >
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400 sm:h-6 sm:w-6" />
                  <span className="font-sans text-sm font-medium leading-relaxed text-foreground sm:text-base">
                    {area}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* WORK STYLE */}
          <section className="mt-12 rounded-3xl border border-border bg-card p-6 shadow-lg shadow-blue-950/5 transition-all duration-500 hover:border-emerald-500/20 dark:shadow-black/20 sm:mt-16 sm:p-8 md:rounded-[32px] md:p-10">
            <div className="flex items-center gap-3 font-sans font-semibold text-emerald-600 dark:text-emerald-400">
              <Sparkles className="h-5 w-5" />
              <span>Ideal Work Style</span>
            </div>

            <p className="mt-6 font-sans text-base leading-relaxed text-foreground sm:mt-8 sm:text-lg">
              {aiReport?.workStyle}
            </p>
          </section>

          {/* CERTIFICATIONS + EXAMS */}
          <section className="mt-12 grid gap-5 sm:mt-16 lg:grid-cols-2 sm:gap-6">
            <div className="rounded-3xl border border-border bg-card p-6 shadow-lg shadow-blue-950/5 transition-all duration-300 hover:-translate-y-0.5 hover:border-violet-500/20 hover:shadow-xl dark:shadow-black/20 sm:p-8">
              <div className="flex items-center gap-3 font-sans font-semibold text-violet-600 dark:text-violet-400">
                <BookOpen className="h-5 w-5" />
                <span>Recommended Certifications</span>
              </div>

              <div className="mt-6 space-y-4 sm:mt-8 sm:space-y-5">
                {aiReport?.certifications?.map((cert: string, index: number) => (
                  <div key={`${cert}-${index}`} className="flex items-start gap-3 sm:gap-4">
                    <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-violet-600 dark:text-violet-400" />
                    <p className="font-sans text-sm leading-relaxed text-foreground sm:text-base">
                      {cert}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-border bg-card p-6 shadow-lg shadow-blue-950/5 transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-500/20 hover:shadow-xl dark:shadow-black/20 sm:p-8">
              <div className="flex items-center gap-3 font-sans font-semibold text-emerald-600 dark:text-emerald-400">
                <GraduationCap className="h-5 w-5" />
                <span>Suggested Exams</span>
              </div>

              <div className="mt-6 space-y-4 sm:mt-8 sm:space-y-5">
                {aiReport?.exams?.map((exam: string, index: number) => (
                  <div key={`${exam}-${index}`} className="flex items-start gap-3 sm:gap-4">
                    <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <p className="font-sans text-sm leading-relaxed text-foreground sm:text-base">
                      {exam}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* CTA */}
          <section className="relative mt-14 overflow-hidden rounded-3xl bg-[linear-gradient(128deg,#1D4ED8_0%,#087568_34%,#5B21B6_100%)] p-7 text-center text-white shadow-xl shadow-blue-950/15 sm:mt-16 sm:rounded-[36px] sm:p-10 md:p-14">
            <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-violet-300/15 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-20 -left-16 h-64 w-64 rounded-full bg-emerald-300/10 blur-3xl" />

            <div className="relative">
              <h2 className="font-heading text-2xl font-bold leading-tight sm:text-3xl md:text-4xl">
                Continue Building Your Future
              </h2>

              <p className="mx-auto mt-4 max-w-3xl font-sans text-base leading-relaxed text-blue-50/90 sm:mt-5 sm:text-lg">
                Save your reports, explore additional assessments,
                and unlock personalized AI-powered career guidance.
              </p>

              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:mt-9 sm:flex-row sm:gap-4">
                <Link
                  href="/dashboard"
                  className="inline-flex w-full items-center justify-center rounded-xl border border-emerald-200/70 bg-[#20D6A0] px-7 py-3.5 font-sans font-bold text-[#062B2A] shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#36E5B0] hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-blue-800 sm:w-auto"
                >
                  Go to Dashboard
                  <ChevronRight className="ml-1 h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                </Link>

                <Link
                  href="/explore"
                  className="inline-flex w-full items-center justify-center rounded-xl border border-white/35 bg-slate-950/20 px-7 py-3.5 font-sans font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:border-white/60 hover:bg-slate-950/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-blue-800 sm:w-auto"
                >
                  Explore More Tests
                  <ChevronRight className="ml-1 h-4 w-4 transition-transform duration-300" />
                </Link>
              </div>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </>
  );
}

export default function ResultsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background transition-colors duration-500">
          <p className="font-heading text-xl font-bold text-muted-foreground">
            Loading your career report...
          </p>
        </div>
      }
    >
      <ResultsContent />
    </Suspense>
  );
}