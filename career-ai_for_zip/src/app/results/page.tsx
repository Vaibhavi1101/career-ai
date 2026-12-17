"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import { Suspense, useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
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

    if (startedRuns.current.has(runKey)) {
      return;
    }

    startedRuns.current.add(runKey);

    
    const updateAggregatedProfile = async (userId: string) => {
      // Load the current profile to determine which data needs generating.
      const { data: currentProfile, error: currentProfileError } = await supabase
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

      const hasCareerRecommendations =
        Array.isArray(currentProfile.career_recommendations) &&
        currentProfile.career_recommendations.length > 0;

      // Fetch all saved reports belonging to this user.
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
        .map(
          (item: { report: AssessmentReport | null }) =>
            item.report?.personalitySummary
        )
        .filter(
          (summary): summary is string =>
            typeof summary === "string" && Boolean(summary.trim())
        );

      // Generate the overall summary only when it is missing.
      if (summaries.length > 0 && needsOverallSummary) {
        try {
          const {
            data: { session },
          } = await supabase.auth.getSession();

          if (!session?.access_token || session.user.id !== userId) {
            throw new Error("Your session has expired. Please log in again.");
          }

          const overallResponse = await fetch(
            "/api/generate-overall-profile",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${session.access_token}`,
              },
              body: JSON.stringify({}),
            }
          );

          const overallData = await readJsonResponse(
            overallResponse,
            "Overall profile generation"
          );

          if (
            typeof overallData.summary === "string" &&
            overallData.summary.trim()
          ) {
            const { error: profileError } = await supabase
              .from("profiles")
              .update({ overall_summary: overallData.summary })
              .eq("id", userId);

            if (profileError) {
              console.error(
                "Could not save overall profile:",
                profileError
              );
            }
          }
        } catch (aggregationError) {
          console.error(
            "Overall profile update failed:",
            aggregationError
          );
        }
      }

      // Generate career recommendations independently of the overall summary.
      if (!hasCareerRecommendations) {
        try {
          const {
            data: { session },
          } = await supabase.auth.getSession();

          if (!session?.access_token || session.user.id !== userId) {
            throw new Error("Your session has expired. Please log in again.");
          }

          const careerResponse = await fetch(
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

          const careerData = await readJsonResponse(
            careerResponse,
            "Career recommendation generation"
          );

          if (
            !Array.isArray(careerData.recommendations) ||
            careerData.recommendations.length === 0
          ) {
            throw new Error("No career recommendations were returned.");
          }

          const { error: recommendationError } = await supabase
            .from("profiles")
            .update({
              career_recommendations: careerData.recommendations,
            })
            .eq("id", userId);

          if (recommendationError) {
            console.error(
              "Could not save career recommendations:",
              recommendationError
            );
          }
        } catch (recommendationError) {
          console.error(
            "Career recommendation update failed:",
            recommendationError
          );
        }
      }
    };


    const generateAndSaveReport = async (
      userId: string,
      assessmentRecord: AssessmentRecord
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
          answers: assessmentRecord.answers,
          domain: assessmentRecord.domain,
          traits: assessmentRecord.traits,
          testType: assessmentRecord.test_type,
        }),
      });

      const reportData = await readJsonResponse(response, "Assessment report generation");

      if (
        !reportData ||
        typeof reportData !== "object" ||
        typeof reportData.personalitySummary !== "string" ||
        !Array.isArray(reportData.careerMatches)
      ) {
        throw new Error("The AI returned an incomplete assessment report. Please try again.");
      }
      
      let savedReport: any = null;

      const { data: insertedReport, error: saveError } = await supabase
        .from("reports")
        .insert({
          user_id: userId,
          assessment_id: assessmentRecord.id,
          report: reportData,
        })
        .select("*")
        .single();

      if (saveError?.code === "23505") {
        // Another request already saved this assessment's report.
        const { data: existingReport, error: lookupError } = await supabase
          .from("reports")
          .select("*")
          .eq("assessment_id", assessmentRecord.id)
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

      setAssessment(assessmentRecord);
      setAiReport(savedReport.report as AssessmentReport);

      await updateAggregatedProfile(userId);

    };

    const fetchAssessment = async () => {
      setLoading(true);
      setErrorMessage("");

      try {
        const { data: authData, error: authError } = await supabase.auth.getUser();
        if (authError) throw authError;

        const user = authData.user;

        if (!user) {
          throw new Error("Please log in to view or generate your assessment report.");
        }

        // Historical reports are display-only: never regenerate or overwrite them.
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

          const { data: assessmentRecord, error: assessmentError } = await supabase
            .from("assessments")
            .select("*")
            .eq("id", reportRecord.assessment_id)
            .eq("user_id", user.id)
            .single();

          if (assessmentError || !assessmentRecord) {
            throw new Error("The assessment linked to this report could not be found.");
          }

          setAssessment(assessmentRecord as AssessmentRecord);
          setAiReport(reportRecord.report as AssessmentReport);
          await updateAggregatedProfile(user.id);
          return;
        }

        // Generate or retrieve a report for a specific saved assessment.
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
            throw new Error("Your saved assessment data is invalid. Please retake the assessment.");
          }

          if (
            !pending.answers ||
            !Array.isArray(pending.traits) ||
            !pending.domain ||
            !pending.testType
          ) {
            throw new Error("Your saved assessment is incomplete. Please retake the assessment.");
          }

          let assessmentRecord: AssessmentRecord | null = null;

          // Persist the assessment ID in localStorage before creating the report.
          // If report generation fails, a retry reuses the same assessment.
          if (pending.assessmentId) {
            const { data, error: lookupError } = await supabase
              .from("assessments")
              .select("*")
              .eq("id", pending.assessmentId)
              .eq("user_id", user.id)
              .single();

            if (!lookupError && data) assessmentRecord = data as AssessmentRecord;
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
              throw new Error(insertError?.message || "Could not save your assessment.");
            }

            assessmentRecord = data as AssessmentRecord;
            pending.assessmentId = assessmentRecord.id;
            localStorage.setItem("pendingAssessment", JSON.stringify(pending));
          }

          const { data: existingReport, error: existingReportError } = await supabase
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

        // Normal signed-in assessment flow: the assessment was saved by /test.
        const { data: latestAssessment, error: assessmentError } = await supabase
          .from("assessments")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle();

        if (assessmentError) throw assessmentError;
        if (!latestAssessment) {
          throw new Error("No completed assessment was found. Please take an assessment first.");
        }

        const assessmentRecord = latestAssessment as AssessmentRecord;
        const { data: existingReport, error: existingReportError } = await supabase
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

      <div className="min-h-screen flex items-center justify-center bg-[#f5f5f7]">

        <p className="text-2xl font-bold text-zinc-800">
          Generating AI Career Report...
        </p>

      </div>

    );

  }

  
  if (errorMessage) {
    return (
      <>
        <Navbar />

        <main className="min-h-screen bg-[#f5f5f7] flex items-center justify-center px-6 py-16">
          <div className="max-w-xl w-full bg-white rounded-3xl border border-zinc-200 shadow-xl p-10 text-center">
            <div className="w-16 h-16 mx-auto rounded-full bg-red-100 flex items-center justify-center">
              <Target className="w-8 h-8 text-red-600" />
            </div>

            <h1 className="text-3xl font-bold text-zinc-900 mt-6">
              Unable to Prepare Your Report
            </h1>

            <p className="text-zinc-600 mt-4 leading-relaxed">
              {errorMessage}
            </p>

            <button
              type="button"
              onClick={() => {
                setErrorMessage("");
                setLoading(true);
                setRetryCount((count) => count + 1);
              }}
              className="mt-8 px-8 py-4 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition"
            >
              Try Again
            </button>

            <div className="mt-4">
              <Link
                href="/dashboard"
                className="text-indigo-600 font-medium hover:underline"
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


      <main className="min-h-screen bg-[#f5f5f7] px-6 py-16">

        <div className="max-w-7xl mx-auto">


          {/* HERO */}
          <div className="text-center">

            <div className="inline-flex items-center gap-3 bg-blue-100 text-blue-700 px-6 py-3 rounded-full font-semibold">

              <Sparkles className="w-5 h-5" />

              {assessment?.domain || "Career Analysis"}

            </div>


            <h1 className="text-5xl md:text-7xl font-extrabold text-zinc-900 mt-8 leading-tight">

              Your AI Career

              <br />

              Report is Ready

            </h1>


            <p className="max-w-4xl mx-auto text-xl md:text-2xl text-zinc-600 leading-relaxed mt-8">

              Based on your assessment responses, our AI has identified
              career paths, strengths, learning directions, and future
              opportunities personalized for you.

            </p>


            <p className="mt-6 text-zinc-500 text-lg">

              Assessment completed on {" "}

              {assessment?.created_at ? new Date(assessment.created_at).toLocaleDateString() : "—"}

            </p>

          </div>

          {/* AI SUMMARY */}
          <div className="mt-16 bg-white rounded-[40px] border border-zinc-200 shadow-xl p-8 md:p-12">

            <div className="flex items-center gap-3 text-indigo-600 font-semibold">

              <Brain className="w-5 h-5" />

              <span>AI Personality & Career Insight</span>

            </div>


            <p className="text-zinc-700 text-xl leading-relaxed mt-8">

              {aiReport?.personalitySummary}

            </p>

          </div>

          {/* REPORT METADATA */}
          <div className="grid md:grid-cols-3 gap-6 mt-14">

            <div className="bg-white rounded-3xl border border-zinc-200 shadow-lg p-6">

              <p className="text-zinc-500 text-sm">
                Assessment Type
              </p>

              <h3 className="text-2xl font-bold text-zinc-900 mt-3">

                {assessment?.test_type || "Career Assessment"}

              </h3>
            </div>

            <div className="bg-white rounded-3xl border border-zinc-200 shadow-lg p-6">

              <p className="text-zinc-500 text-sm">
                Traits Detected
              </p>

              <h3 className="text-2xl font-bold text-zinc-900 mt-3">
                {assessment?.traits?.length || 0}
              </h3>
            </div>

            <div className="bg-white rounded-3xl border border-zinc-200 shadow-lg p-6">

              <p className="text-zinc-500 text-sm">
                Report Generated
              </p>

              <h3 className="text-2xl font-bold text-zinc-900 mt-3">
                AI Powered
              </h3>
            </div>
          </div>

          {/* DOMINANT TRAITS */}
          <div className="grid md:grid-cols-3 gap-6 mt-14">

            {assessment?.traits
              ?.slice(0, 6)
              ?.map((trait: string) => (

                <div
                  key={trait}
                  className="bg-white rounded-3xl border border-zinc-200 shadow-lg p-6 text-center"
                >
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-blue-100 flex items-center justify-center">
                    <Brain className="w-7 h-7 text-blue-600" />
                  </div>

                  <h3 className="text-xl font-bold text-zinc-900 mt-5 capitalize">
                    {trait.replace("_", " ")}
                  </h3>
                </div>
              ))}
          </div>

          {/* CAREERS */}
          <div className="mt-16">

            <div className="flex items-center gap-3 text-blue-600 font-semibold">

              <Target className="w-5 h-5" />

              <span>Top Career Matches</span>

            </div>


            <h2 className="text-4xl font-bold text-zinc-900 mt-5">

              Recommended Career Paths

            </h2>


            <div className="grid lg:grid-cols-3 gap-8 mt-10">

              {aiReport?.careerMatches?.map(
                (
                  career: string,
                  index: number
                ) => (

                  <div
                    key={index}
                    className="bg-white rounded-[40px] border border-zinc-200 shadow-xl p-8 hover:shadow-2xl hover:border-blue-200 transition-all duration-300"
                  >

                    <div className="w-16 h-16 rounded-2xl bg-blue-100 flex items-center justify-center">

                      <TrendingUp className="w-8 h-8 text-blue-600" />

                    </div>


                    <h3 className="text-2xl font-bold text-zinc-900 mt-8">

                      {career}

                    </h3>


                    <div className="mt-8 flex items-center text-blue-600 font-semibold gap-2">

                      <span>Explore Career</span>

                      <ChevronRight className="w-4 h-4" />

                    </div>

                  </div>

                )
              )}

            </div>

          </div>


          {/* STRENGTHS */}
          <div className="mt-16">

            <div className="flex items-center gap-3 text-blue-600 font-semibold">

              <Target className="w-5 h-5" />

              <span>Strengths</span>

            </div>

            <h2 className="text-4xl font-bold text-zinc-900 mt-5 mb-10">

              Your Core Strengths

            </h2>

            <div className="grid md:grid-cols-4 gap-6">

              {aiReport?.strengths?.length ? (

                aiReport.strengths.map(
                  (
                    strength: string,
                    index: number
                  ) => (

                    <div
                      key={index}
                      className="bg-green-50 rounded-[32px] border border-green-300 shadow-lg p-7"
                    >
                      <div className="w-10 h-10 rounded-3xl bg-blue-100 flex items-center justify-center">
                        <Brain className="w-5 h-5 text-blue-600" />
                      </div>

                      <div className="mt-1">

                        <h3 className="text-2xl font-bold text-zinc-900">

                          {strength}

                        </h3>

                        <p className="text-zinc-500 mt-2 leading-relaxed">
                          Core strength identified through your behavioral
                          and career assessment patterns.
                        </p>
                      </div>
                    </div>
                  )
                )
              ) : (

                <div className="bg-white rounded-3xl p-8 shadow-lg">

                  <p className="text-zinc-500">
                    No strengths generated yet.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* GROWTH AREAS */}
          <div className="mt-16 bg-white rounded-[40px] border border-zinc-200 shadow-xl p-8 md:p-12">

            <div className="flex items-center gap-3 text-rose-600 font-semibold">
              <Target className="w-5 h-5" />
              <span>Growth Areas</span>
            </div>

            <div className="grid md:grid-cols-2 gap-6 mt-10">
              {aiReport?.growthAreas?.map(
                (
                  area: string,
                  index: number
                ) => (

                  <div
                    key={index}
                    className="flex items-start gap-4 bg-rose-50 rounded-2xl px-6 py-5"
                  >
                    <CheckCircle2 className="w-6 h-6 text-rose-600 mt-1" />

                    <span className="text-zinc-800 font-medium text-lg">
                      {area}

                    </span>
                  </div>
                )
              )}
            </div>
          </div>


          {/* WORK STYLE */}
          <div className="mt-16 bg-white rounded-[40px] border border-zinc-200 shadow-xl p-8 md:p-12">

            <div className="flex items-center gap-3 text-cyan-600 font-semibold">

              <Sparkles className="w-5 h-5" />
              <span>Ideal Work Style</span>
            </div>

            <p className="text-zinc-700 text-xl leading-relaxed mt-8">
              {aiReport?.workStyle}

            </p>
          </div>


          {/* CERTIFICATIONS + EXAMS */}
          <div className="grid lg:grid-cols-2 gap-10 mt-16">


            {/* CERTIFICATIONS */}
            <div className="bg-white rounded-[40px] border border-zinc-200 shadow-xl p-8 md:p-10">

              <div className="flex items-center gap-3 text-purple-600 font-semibold">

                <BookOpen className="w-5 h-5" />

                <span>Recommended Certifications</span>

              </div>


              <div className="space-y-5 mt-8">

                {aiReport?.certifications?.map(
                  (
                    cert: string,
                    index: number
                  ) => (

                    <div
                      key={index}
                      className="flex items-start gap-4"
                    >

                      <CheckCircle2 className="w-5 h-5 text-purple-600 mt-1" />

                      <p className="text-zinc-700 text-lg">

                        {cert}

                      </p>

                    </div>

                  )
                )}

              </div>

            </div>


            {/* EXAMS */}
            <div className="bg-white rounded-[40px] border border-zinc-200 shadow-xl p-8 md:p-10">

              <div className="flex items-center gap-3 text-orange-600 font-semibold">

                <GraduationCap className="w-5 h-5" />

                <span>Suggested Exams</span>

              </div>


              <div className="space-y-5 mt-8">

                {aiReport?.exams?.map(
                  (
                    exam: string,
                    index: number
                  ) => (

                    <div
                      key={index}
                      className="flex items-start gap-4"
                    >

                      <CheckCircle2 className="w-5 h-5 text-orange-600 mt-1" />

                      <p className="text-zinc-700 text-lg">

                        {exam}

                      </p>

                    </div>

                  )
                )}

              </div>

            </div>

          </div>


          {/* CTA */}
          <div className="mt-20 text-center bg-gradient-to-r from-indigo-600 to-violet-600 rounded-[40px] p-10 md:p-16 text-white shadow-2xl">

            <h2 className="text-4xl md:text-5xl font-bold leading-tight">

              Continue Building Your Future

            </h2>


            <p className="max-w-3xl mx-auto text-lg md:text-xl text-blue-100 mt-6 leading-relaxed">

              Save your reports, explore additional assessments,
              and unlock personalized AI-powered career guidance.

            </p>


            <div className="flex flex-col sm:flex-row items-center justify-center gap-5 mt-10">

              <Link
                href="/dashboard"
                className="px-8 py-4 rounded-2xl bg-white text-indigo-700 font-bold text-lg hover:scale-[1.03] transition duration-300"
              >
                Go to Dashboard
              </Link>


              <Link
                href="/explore"
                className="px-8 py-4 rounded-2xl border border-white/30 bg-white/10 backdrop-blur-md text-white font-semibold text-lg hover:bg-white/20 transition"
              >
                Explore More Tests
              </Link>

            </div>

          </div>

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
        <div className="min-h-screen flex items-center justify-center bg-[#f5f5f7]">
          <p className="text-xl font-bold text-zinc-800">
            Loading your career report...
          </p>
        </div>
      }
    >
      <ResultsContent />
    </Suspense>
  );
}