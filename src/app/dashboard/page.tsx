"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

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
  ClipboardList,
  RefreshCw,
  ArrowUpRight,
} from "lucide-react";

function SectionHeading({
  icon: Icon,
  title,
  color = "text-primary",
}: {
  icon: React.ElementType;
  title: string;
  color?: string;
}) {
  return (
    <div className={`flex items-center gap-3 ${color}`}>
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-current/10">
        <Icon className="h-5 w-5" />
      </div>
      <h2 className="font-heading text-lg font-bold tracking-tight text-foreground">
        {title}
      </h2>
    </div>
  );
}


function DashboardCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`
        group relative rounded-3xl border border-border bg-card
        p-6 transform-gpu
        shadow-[0_2px_12px_rgba(30,41,59,0.06)]
        dark:shadow-[0_4px_16px_rgba(0,0,0,0.12)]
        transition-[transform,box-shadow,border-color]
        duration-700
        ease-[cubic-bezier(0.22,1,0.36,1)]
        hover:border-primary/25
        hover:shadow-[0_12px_28px_-12px_rgba(37,99,235,0.30)]
        dark:hover:shadow-[0_8px_24px_-10px_rgba(0,0,0,0.35)]
        motion-reduce:transition-none
        sm:p-8
        ${className}
      `}
    >
      {children}
    </section>
  );
}


function StatCard({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  tone: "blue" | "green" | "violet" | "orange";
}) {
  const tones = {
    blue: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    green: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    violet: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
    orange: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
  };

  return (
    <div
      className={`
        group rounded-3xl border border-border bg-card
        p-6 transform-gpu
        shadow-[0_2px_12px_rgba(30,41,59,0.06)]
        dark:shadow-[0_4px_16px_rgba(0,0,0,0.12)]
        transition-[transform,box-shadow,border-color]
        duration-700
        ease-[cubic-bezier(0.22,1,0.36,1)]
        hover:border-primary/25
        hover:shadow-[0_12px_28px_-12px_rgba(37,99,235,0.20)]
        dark:hover:shadow-[0_8px_24px_-10px_rgba(0,0,0,0.35)]
        motion-reduce:transition-none
        sm:p-7
      `}
    >
      <div
        className={`
          flex h-12 w-12 items-center justify-center rounded-2xl
          transition-transform duration-700
          ease-[cubic-bezier(0.22,1,0.36,1)]
          group-hover:scale-105
          ${tones[tone]}
        `}
      >
        <Icon className="h-6 w-6" />
      </div>

      <p className="mt-6 text-sm font-semibold text-muted-foreground">
        {label}
      </p>

      <p className="mt-2 break-words font-heading text-3xl font-bold tracking-tight text-foreground">
        {value}
      </p>
    </div>
  );
}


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
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-5 bg-background px-6 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <RefreshCw className="h-7 w-7 animate-spin" />
        </div>
        <div>
          <h2 className="font-heading text-xl font-bold text-foreground">
            Preparing your dashboard
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Gathering your career insights and progress...
          </p>
        </div>
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center bg-background px-6 text-center">
        <div className="max-w-md rounded-3xl border border-border bg-card p-8 shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
            <Activity className="h-6 w-6" />
          </div>

          <h2 className="mt-5 font-heading text-xl font-bold text-foreground">
            We couldn't load your dashboard
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            {errorMessage}
          </p>

          <Button
            onClick={() => window.location.reload()}
            className="mt-7"
          >
            <RefreshCw className="h-4 w-4" />
            Try Again
          </Button>
        </div>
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

  const aggregatedRecommendations = Array.isArray(
    profile?.career_recommendations
  )
    ? [...profile.career_recommendations]
        .filter(
          (item: any) =>
            item &&
            typeof item.career === "string" &&
            item.career.trim()
        )
        .sort(
          (a: any, b: any) =>
            (Number(b.confidence) || 0) -
            (Number(a.confidence) || 0)
        )
    : [];

  const topCareers = aggregatedRecommendations.slice(0, 4);
  const topStrengths = getTopItems(allTraits, 8);

  const roadmap = Array.isArray(journey?.roadmap)
    ? journey.roadmap
    : [];

  const totalSteps = journey?.total_steps ?? roadmap.length;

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
    aggregatedRecommendations[0]?.career || "No Report Yet";

  return (
    <>
      <main className="min-h-screen bg-background">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-10 lg:py-12">
          {/* HERO */}
          <section className="relative isolate overflow-hidden rounded-[2rem] bg-gradient-to-br from-blue-700 via-indigo-700 to-violet-800 p-7 text-white shadow-xl shadow-indigo-950/10 sm:p-10 lg:p-12">
            <div className="pointer-events-none absolute -right-20 -top-24 -z-10 h-72 w-72 rounded-full bg-emerald-400/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-28 left-1/3 -z-10 h-72 w-72 rounded-full bg-violet-300/20 blur-3xl" />

            <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-blue-100 backdrop-blur-md">
                  <Sparkles className="h-4 w-4 text-emerald-300" />
                  Your CareerAI Dashboard
                </div>

                <h1 className="mt-7 font-heading text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                  Welcome back,
                  <span className="mt-1 block text-emerald-300">
                    {profile?.full_name || "Student"}
                  </span>
                </h1>

                <p className="mt-5 max-w-xl text-base leading-relaxed text-blue-100 sm:text-lg">
                  Your career journey is taking shape. Review your
                  assessments, discover your strengths, and keep moving
                  towards your future.
                </p>

                <div className="mt-8 flex flex-wrap gap-3">
                  <Button
                    asChild
                    variant="secondary"
                    size="lg"
                    style={{
                      backgroundColor: "#20D6A0",
                      color: "#062B2A",
                      borderColor: "#A7F3D0",
                      opacity: 1,
                    }}
                    className="shadow-lg shadow-emerald-950/20 hover:brightness-110"
                  >
                    <Link href="/explore">
                      Start an Assessment
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </Button>

                  <Button asChild variant="outline" size="lg" className="border-white/50 bg-slate-950/25 text-white shadow-sm hover:border-white/70 hover:bg-slate-950/40 hover:text-white">
                    <Link href="/dashboard/career-explorer">
                      Explore Careers
                      <ChevronRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </div>

              <div className="w-full rounded-3xl border border-white/20 bg-white/10 p-6 backdrop-blur-xl transition-all duration-300 hover:bg-white/[0.14] lg:max-w-xs lg:p-7">
                <div className="flex items-center gap-2 text-sm font-semibold text-blue-100">
                  <Target className="h-4 w-4 text-emerald-300" />
                  Top Career Match
                </div>

                <p className="mt-5 break-words font-heading text-2xl font-bold leading-snug sm:text-3xl">
                  {topCareer}
                </p>

                <div className="mt-6 h-px bg-white/20" />

                <p className="mt-5 text-sm leading-relaxed text-blue-100">
                  Your latest career insights, all in one place.
                </p>
              </div>
            </div>
          </section>

          {/* PROFILE SNAPSHOT */}
          <div className="mt-8">
            <DashboardCard>
              <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                <SectionHeading
                  icon={User}
                  title="Profile Snapshot"
                  color="text-blue-600 dark:text-blue-400"
                />

                <Link
                  href="/dashboard/profile"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-primary transition-colors hover:text-violet-500"
                >
                  View Profile
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="mt-7 grid grid-cols-2 gap-x-5 gap-y-7 md:grid-cols-4">
                {[
                  ["Name", profile?.full_name],
                  ["Grade", profile?.grade],
                  ["Stream", profile?.stream],
                  ["Career Goal", profile?.career_goal],
                ].map(([label, value]) => (
                  <div key={label} className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      {label}
                    </p>
                    <p className="mt-2 break-words font-heading text-lg font-bold text-foreground">
                      {value || "Not Set"}
                    </p>
                  </div>
                ))}
              </div>
            </DashboardCard>
          </div>

          {/* STATS */}
          <section className="mt-10">
            <div className="mb-5">
              <p className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                Your progress at a glance
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                icon={Brain}
                label="Assessments Taken"
                value={assessments.length}
                tone="blue"
              />
              <StatCard
                icon={Target}
                label="Selected Career"
                value={profile?.selected_career || "Not Selected"}
                tone="green"
              />
              <StatCard
                icon={Award}
                label="Strengths Found"
                value={latestReport?.strengths?.length || 0}
                tone="violet"
              />
              <StatCard
                icon={TrendingUp}
                label="Roadmap Steps"
                value={totalSteps}
                tone="orange"
              />
            </div>
          </section>

          {/* CAREER INTELLIGENCE AND DNA */}
          <section className="mt-10 grid gap-6 lg:grid-cols-2">
            <DashboardCard>
              <SectionHeading
                icon={Compass}
                title="Career Intelligence"
                color="text-blue-600 dark:text-blue-400"
              />

              <p className="mt-2 text-sm text-muted-foreground">
                Career paths appearing most often in your reports.
              </p>

              <div className="mt-6 space-y-3">
                {topCareers.length > 0 ? (
                  topCareers.map((career: any, index: number) => (
                    <div
                      key={`${career.career}-${index}`}
                      className="group flex items-center gap-4 rounded-2xl border border-blue-500/10 bg-blue-500/5 px-4 py-4 transition-all duration-300 hover:border-blue-500/30 hover:bg-blue-500/10"
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-sm font-bold text-blue-600 dark:text-blue-400">
                        {index + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="font-semibold text-foreground">
                          {career.career}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {Number(career.confidence) || 0}% confidence
                        </p>
                      </div>
                      <ChevronRight className="ml-auto h-4 w-4 text-muted-foreground transition-transform duration-300 group-hover:translate-x-1" />
                    </div>
                  ))
                ) : (
                  <div className="rounded-2xl bg-muted/70 p-5">
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      Complete assessments to discover your career matches.
                    </p>
                    <Link
                      href="/explore"
                      className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
                    >
                      Take an assessment
                      <ChevronRight className="h-4 w-4" />
                    </Link>
                  </div>
                )}
              </div>
            </DashboardCard>

            <DashboardCard>
              <SectionHeading
                icon={Brain}
                title="Career DNA"
                color="text-emerald-600 dark:text-emerald-400"
              />

              <p className="mt-2 text-sm text-muted-foreground">
                Strengths and traits identified through your assessments.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                {topStrengths.length > 0 ? (
                  topStrengths.map((trait: any, index: number) => (
                    <span
                      key={`${trait}-${index}`}
                      className="rounded-full border border-emerald-500/15 bg-emerald-500/10 px-4 py-2 text-sm font-semibold text-emerald-700 transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-500/30 dark:text-emerald-300"
                    >
                      {trait}
                    </span>
                  ))
                ) : (
                  <p className="rounded-2xl bg-muted/70 p-5 text-sm leading-relaxed text-muted-foreground">
                    Your strengths will appear here as you complete
                    assessments.
                  </p>
                )}
              </div>
            </DashboardCard>
          </section>

          {/* CURRENT JOURNEY */}
          <section className="mt-6">
            <DashboardCard>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <SectionHeading
                  icon={Target}
                  title="Current Journey"
                  color="text-violet-600 dark:text-violet-400"
                />

                {journey && (
                  <span className="w-fit rounded-full bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                    Active Journey
                  </span>
                )}
              </div>

              {journey ? (
                <div className="mt-7">
                  <div className="grid gap-6 sm:grid-cols-2">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">
                        Selected Career
                      </p>
                      <h3 className="mt-2 font-heading text-2xl font-bold text-foreground">
                        {journey.career || "Not Available"}
                      </h3>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-muted-foreground">
                        Roadmap Progress
                      </p>
                      <h3 className="mt-2 font-heading text-2xl font-bold text-foreground">
                        {completedSteps}{" "}
                        <span className="text-muted-foreground">/</span>{" "}
                        {totalSteps} Steps
                      </h3>
                    </div>
                  </div>

                  <div className="mt-7">
                    <div
                      className="h-3 overflow-hidden rounded-full bg-muted"
                      role="progressbar"
                      aria-valuenow={journeyProgress}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label="Career journey progress"
                    >
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-blue-500 via-emerald-500 to-violet-500 transition-all duration-1000 ease-out"
                        style={{
                          width: `${journeyProgress}%`,
                        }}
                      />
                    </div>

                    <p className="mt-3 text-sm font-semibold text-muted-foreground">
                      {journeyProgress}% completed
                    </p>
                  </div>

                  <Button asChild className="mt-7">
                    <Link href="/dashboard/career-journey">
                      Continue Career Journey
                      <ChevronRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              ) : (
                <div className="mt-7 rounded-2xl border border-dashed border-border bg-muted/40 p-6">
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    You haven't selected a career or started a roadmap yet.
                    Choose a career to begin building your personalised
                    journey.
                  </p>

                  <Button asChild variant="primary" className="mt-5">
                    <Link href="/dashboard/career-explorer">
                      Explore Careers
                      <ChevronRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              )}
            </DashboardCard>
          </section>

          {/* OVERALL CAREER PROFILE */}
          <section className="mt-6">
            <DashboardCard>
              <SectionHeading
                icon={Sparkles}
                title="Overall Career Profile"
                color="text-blue-600 dark:text-blue-400"
              />

              <div className="mt-6 rounded-2xl bg-gradient-to-br from-blue-500/5 via-violet-500/5 to-emerald-500/5 p-5 sm:p-6">
                <p className="text-base leading-8 text-muted-foreground">
                  {cleanSummary ||
                    "Complete assessments to build your AI-generated career profile."}
                </p>
              </div>
            </DashboardCard>
          </section>

          {/* PROFILE COMPLETION */}
          <section className="mt-6">
            <DashboardCard>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <SectionHeading
                  icon={TrendingUp}
                  title="Profile Completion"
                  color="text-emerald-600 dark:text-emerald-400"
                />

                <Link
                  href="/dashboard/profile"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
                >
                  Complete your profile
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="mt-7">
                <div className="mb-3 flex items-center justify-between gap-4">
                  <span className="text-sm font-medium text-muted-foreground">
                    Profile Strength
                  </span>
                  <span className="font-heading text-lg font-bold text-foreground">
                    {completion}%
                  </span>
                </div>

                <div
                  className="h-3 overflow-hidden rounded-full bg-muted"
                  role="progressbar"
                  aria-valuenow={completion}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Profile completion"
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-500 via-emerald-500 to-violet-500 transition-all duration-1000 ease-out"
                    style={{ width: `${completion}%` }}
                  />
                </div>

                <p className="mt-3 text-sm text-muted-foreground">
                  {completedFields} of {profileFields.length} profile details
                  completed
                </p>
              </div>
            </DashboardCard>
          </section>

          {/* RECENT ACTIVITY */}
          <section className="mt-6">
            <DashboardCard>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <SectionHeading
                  icon={Activity}
                  title="Recent Activity"
                  color="text-orange-600 dark:text-orange-400"
                />

                <Link
                  href="/dashboard/assessments"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
                >
                  View Assessments
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="mt-6 space-y-3">
                {assessments.length > 0 ? (
                  assessments.slice(0, 5).map((assessment) => (
                    <div
                      key={assessment.id}
                      className="group flex flex-col gap-4 rounded-2xl border border-border bg-muted/40 px-4 py-4 transition-all duration-300 hover:border-primary/25 hover:bg-muted/70 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                    >
                      <div className="flex items-center gap-4">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
                          <ClipboardList className="h-5 w-5" />
                        </div>

                        <div>
                          <h3 className="font-heading font-bold text-foreground">
                            {assessment.test_type || "Assessment"}
                          </h3>

                          <p className="mt-1 text-xs text-muted-foreground">
                            {new Date(
                              assessment.created_at
                            ).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      <span className="flex items-center gap-2 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="h-4 w-4" />
                        Completed
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="rounded-2xl bg-muted/50 p-6 text-center">
                    <ClipboardList className="mx-auto h-8 w-8 text-muted-foreground" />
                    <p className="mt-3 text-sm text-muted-foreground">
                      Your completed assessments will appear here.
                    </p>
                    <Link
                      href="/explore"
                      className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
                    >
                      Take your first assessment
                      <ChevronRight className="h-4 w-4" />
                    </Link>
                  </div>
                )}
              </div>
            </DashboardCard>
          </section>
        </div>
      </main>

      <Footer />
    </>
  );
}