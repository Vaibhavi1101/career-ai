
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { supabase } from "@/lib/supabase";
import { getTopItems } from "@/lib/dashboard-utils";

import Footer from "@/components/layout/footer";

import {
  User,
  Compass,
  Activity,
  Brain,
  TrendingUp,
  Target,
  Award,
  Sparkles,
  ChevronRight,
  CheckCircle2,
} from "lucide-react";

export default function DashboardPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [profile, setProfile] = useState<any>(null);
  const [reports, setReports] = useState<any[]>([]);
  const [assessments, setAssessments] = useState<any[]>([]);
  const [journey, setJourney] = useState<any>(null);

  useEffect(() => {
    let cancelled = false;

    const fetchDashboard = async () => {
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

        const [
          profileResult,
          reportsResult,
          assessmentsResult,
          journeyResult,
        ] = await Promise.all([
          supabase
            .from("profiles")
            .select("*")
            .eq("id", user.id)
            .maybeSingle(),

          supabase
            .from("reports")
            .select("*")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false }),

          supabase
            .from("assessments")
            .select("*")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false }),

          supabase
            .from("journeys")
            .select("*")
            .eq("user_id", user.id)
            .eq("status", "active")
            .order("created_at", { ascending: false })
            .limit(1),
        ]);

        if (profileResult.error) throw profileResult.error;
        if (reportsResult.error) throw reportsResult.error;
        if (assessmentsResult.error) throw assessmentsResult.error;
        if (journeyResult.error) throw journeyResult.error;

        if (cancelled) return;

        setProfile(profileResult.data);
        setReports(reportsResult.data || []);
        setAssessments(assessmentsResult.data || []);
        setJourney(journeyResult.data?.[0] || null);
      } catch (error: any) {
        console.error("Dashboard loading error:", error);

        if (!cancelled) {
          setErrorMessage(
            error?.message ||
              "Unable to load your dashboard. Please try again."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchDashboard();

    return () => {
      cancelled = true;
    };
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f5f5f7]">
        <p className="text-zinc-600 text-xl font-semibold">
          Loading Dashboard...
        </p>
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#f5f5f7] px-6">
        <p className="text-red-600 font-semibold text-lg text-center">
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

  const latestReport = reports[0]?.report;

  const allCareers = reports.flatMap((report) =>
    Array.isArray(report.report?.careerMatches)
      ? report.report.careerMatches
      : []
  );

  const allTraits = assessments.flatMap((assessment) =>
    Array.isArray(assessment.traits) ? assessment.traits : []
  );

  const topCareers = getTopItems(allCareers, 4);
  const topStrengths = getTopItems(allTraits, 8);

  const roadmap = Array.isArray(journey?.roadmap)
    ? journey.roadmap
    : [];

  const totalSteps =
    journey?.total_steps ?? roadmap.length;

  const completedSteps =
    journey?.completed_steps ??
    roadmap.filter((step: any) => step.completed).length;

  const journeyProgress =
    totalSteps > 0
      ? Math.round((completedSteps / totalSteps) * 100)
      : 0;

  const profileFields = [
    profile?.full_name,
    profile?.grade,
    profile?.stream,
    profile?.career_goal,
    profile?.selected_career,
    profile?.bio,
  ];

  const completedFields = profileFields.filter(Boolean).length;

  const completion = Math.round(
    (completedFields / profileFields.length) * 100
  );

  const cleanSummary = profile?.overall_summary
    ?.replace(/^overall career profile:?/i, "")
    .trim();

  const topCareer =
    latestReport?.careerMatches?.[0] || "No Report Yet";

  return (
    <>
      <main className="min-h-screen bg-[#f5f5f7]">
        <div className="flex-1 px-6 md:px-10 py-14">
          <div className="max-w-7xl mx-auto">

            {/* HERO */}
            <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-700 rounded-[40px] p-8 md:p-10 text-white shadow-2xl">
              <div className="flex flex-col lg:flex-row items-start justify-between gap-10">
                <div>
                  <div className="inline-flex items-center gap-3 bg-white/10 border border-white/20 backdrop-blur-md px-5 py-3 rounded-full text-blue-100 font-semibold">
                    <Sparkles className="w-5 h-5" />
                    AI Career Dashboard
                  </div>

                  <h1 className="text-5xl font-extrabold mt-8 leading-tight">
                    Welcome back,
                    <br />
                    {profile?.full_name || "Student"}
                  </h1>

                  <p className="text-xl text-blue-100 leading-relaxed mt-6 max-w-3xl">
                    Track your assessments, explore AI-generated career
                    insights, and continue building your future roadmap.
                  </p>
                </div>

                <div className="bg-white/10 border border-white/20 backdrop-blur-md rounded-3xl p-8 min-w-[220px]">
                  <p className="text-blue-100 font-medium">
                    Top Career Match
                  </p>

                  <h2 className="text-3xl font-bold mt-4">
                    {topCareer}
                  </h2>

                  <div className="mt-8">
                    <Link
                      href="/explore"
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white text-indigo-700 font-semibold hover:scale-[1.03] transition"
                    >
                      Take New Assessment
                      <ChevronRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* PROFILE SNAPSHOT */}
            <div className="mt-10 bg-white rounded-[40px] p-8 shadow-xl border border-zinc-200">
              <div className="flex items-center gap-3 text-blue-600 font-semibold mb-8">
                <User className="w-5 h-5" />
                Profile Snapshot
              </div>

              <div className="grid md:grid-cols-4 gap-6">
                {[
                  ["Name", profile?.full_name],
                  ["Grade", profile?.grade],
                  ["Stream", profile?.stream],
                  ["Career Goal", profile?.career_goal],
                ].map(([label, value]) => (
                  <div key={label}>
                    <p className="text-zinc-500 text-sm">{label}</p>
                    <h3 className="text-xl font-bold mt-1">
                      {value || "Not Set"}
                    </h3>
                  </div>
                ))}
              </div>
            </div>

            {/* STATS */}
            <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-6 mt-12">
              <div className="bg-white rounded-3xl p-8 border border-zinc-200 shadow-lg">
                <div className="w-14 h-14 rounded-2xl bg-blue-100 flex items-center justify-center">
                  <Brain className="w-7 h-7 text-blue-600" />
                </div>
                <h3 className="text-zinc-500 font-medium mt-6">
                  Assessments Taken
                </h3>
                <p className="text-4xl font-bold text-zinc-900 mt-3">
                  {assessments.length}
                </p>
              </div>

              <div className="bg-white rounded-3xl p-8 border border-zinc-200 shadow-lg">
                <div className="w-14 h-14 rounded-2xl bg-emerald-100 flex items-center justify-center">
                  <Target className="w-7 h-7 text-emerald-600" />
                </div>
                <h3 className="text-zinc-500 font-medium mt-6">
                  Top Career
                </h3>
                <p className="text-2xl font-bold text-zinc-900 mt-3 leading-snug">
                  {topCareer}
                </p>
              </div>

              <div className="bg-white rounded-3xl p-8 border border-zinc-200 shadow-lg">
                <div className="w-14 h-14 rounded-2xl bg-purple-100 flex items-center justify-center">
                  <Award className="w-7 h-7 text-purple-600" />
                </div>
                <h3 className="text-zinc-500 font-medium mt-6">
                  Strengths Found
                </h3>
                <p className="text-4xl font-bold text-zinc-900 mt-3">
                  {latestReport?.strengths?.length || 0}
                </p>
              </div>

              <div className="bg-white rounded-3xl p-8 border border-zinc-200 shadow-lg">
                <div className="w-14 h-14 rounded-2xl bg-orange-100 flex items-center justify-center">
                  <TrendingUp className="w-7 h-7 text-orange-600" />
                </div>
                <h3 className="text-zinc-500 font-medium mt-6">
                  Roadmap Steps
                </h3>
                <p className="text-4xl font-bold text-zinc-900 mt-3">
                  {totalSteps}
                </p>
              </div>
            </div>

            {/* CAREER INTELLIGENCE AND DNA */}
            <div className="grid lg:grid-cols-2 gap-8 mt-14">
              <div className="bg-white rounded-[40px] p-10 shadow-xl border border-zinc-200">
                <div className="flex items-center gap-3 text-indigo-600 font-semibold">
                  <Compass className="w-5 h-5" />
                  Career Intelligence
                </div>

                <div className="space-y-4 mt-8">
                  {topCareers.length > 0 ? (
                    topCareers.map((career: any, index: number) => (
                      <div
                        key={`${career}-${index}`}
                        className="bg-indigo-50 rounded-2xl px-5 py-4 font-medium text-zinc-800"
                      >
                        {career}
                      </div>
                    ))
                  ) : (
                    <p className="text-zinc-500">
                      Complete assessments to discover your career matches.
                    </p>
                  )}
                </div>
              </div>

              <div className="bg-white rounded-[40px] p-10 shadow-xl border border-zinc-200">
                <div className="flex items-center gap-3 text-emerald-600 font-semibold">
                  <Brain className="w-5 h-5" />
                  Career DNA
                </div>

                <div className="flex flex-wrap gap-4 mt-8">
                  {topStrengths.length > 0 ? (
                    topStrengths.map((trait: any, index: number) => (
                      <div
                        key={`${trait}-${index}`}
                        className="px-5 py-3 rounded-full bg-emerald-50 text-emerald-700 font-medium"
                      >
                        {trait}
                      </div>
                    ))
                  ) : (
                    <p className="text-zinc-500">
                      Your strengths will appear as you complete assessments.
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* CURRENT JOURNEY */}
            <div className="mt-14 bg-white rounded-[40px] p-10 shadow-xl border border-zinc-200">
              <div className="flex items-center gap-3 text-purple-600 font-semibold">
                <Target className="w-5 h-5" />
                Current Journey
              </div>

              {journey ? (
                <div className="mt-8">
                  <div className="grid md:grid-cols-2 gap-8">
                    <div>
                      <p className="text-zinc-500">Selected Career</p>
                      <h3 className="text-3xl font-bold mt-2">
                        {journey.career || "Not Available"}
                      </h3>
                    </div>

                    <div>
                      <p className="text-zinc-500">Roadmap Progress</p>
                      <h3 className="text-3xl font-bold mt-2">
                        {completedSteps} / {totalSteps} Steps
                      </h3>
                    </div>
                  </div>

                  <div className="mt-6 h-3 bg-zinc-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-indigo-600 to-violet-600"
                      style={{ width: `${journeyProgress}%` }}
                    />
                  </div>

                  <p className="text-zinc-500 mt-3">
                    {journeyProgress}% completed
                  </p>

                  <Link
                    href="/dashboard/career-journey"
                    className="inline-flex items-center gap-2 mt-6 text-indigo-600 font-semibold hover:underline"
                  >
                    Continue Career Journey
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>
              ) : (
                <div className="mt-8">
                  <p className="text-zinc-500">
                    You haven't selected a career or started a roadmap yet.
                  </p>
                  <Link
                    href="/dashboard/career-explorer"
                    className="inline-flex items-center gap-2 mt-5 text-indigo-600 font-semibold hover:underline"
                  >
                    Explore Careers
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>
              )}
            </div>

            {/* AI PROFILE */}
            <div className="mt-14 bg-white rounded-[40px] p-10 shadow-xl border border-zinc-200">
              <div className="flex items-center gap-3 text-blue-600 font-semibold">
                <Sparkles className="w-5 h-5" />
                Overall Career Profile
              </div>

              <p className="text-xl text-zinc-700 leading-relaxed mt-8">
                {cleanSummary ||
                  "Complete assessments to build your AI-generated career profile."}
              </p>
            </div>

            {/* PROFILE COMPLETION */}
            <div className="mt-14 bg-white rounded-[40px] p-10 shadow-xl border border-zinc-200">
              <div className="flex items-center gap-3 text-emerald-600 font-semibold">
                <TrendingUp className="w-5 h-5" />
                Profile Completion
              </div>

              <div className="mt-8">
                <div className="flex justify-between mb-3">
                  <span className="font-medium">Profile Strength</span>
                  <span className="font-bold">{completion}%</span>
                </div>

                <div className="w-full h-4 bg-zinc-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-blue-600 to-purple-600"
                    style={{ width: `${completion}%` }}
                  />
                </div>
              </div>
            </div>

            {/* RECENT ACTIVITY */}
            <div className="mt-14 bg-white rounded-[40px] p-10 shadow-xl border border-zinc-200">
              <div className="flex items-center gap-3 text-orange-600 font-semibold">
                <Activity className="w-5 h-5" />
                Recent Activity
              </div>

              <div className="space-y-4 mt-8">
                {assessments.length > 0 ? (
                  assessments.slice(0, 5).map((assessment) => (
                    <div
                      key={assessment.id}
                      className="flex items-center justify-between rounded-2xl bg-zinc-50 px-5 py-4"
                    >
                      <div>
                        <h2 className="font-semibold text-blue-900 text-xl">
                          {assessment.test_type || "Assessment"}
                        </h2>

                        <p className="text-sm text-zinc-500">
                          {new Date(
                            assessment.created_at
                          ).toLocaleDateString()}
                        </p>
                      </div>

                      <span className="flex items-center gap-2 text-emerald-600 font-medium">
                        <CheckCircle2 className="w-5 h-5" />
                        Completed
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-zinc-500">
                    Your completed assessments will appear here.
                  </p>
                )}
              </div>
            </div>

          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}