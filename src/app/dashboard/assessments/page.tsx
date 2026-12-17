"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  FileText,
  Calendar,
  Brain,
  ArrowRight,
  ClipboardList,
  Sparkles,
} from "lucide-react";

export default function AssessmentsPage() {
  const [loading, setLoading] = useState(true);
  const [assessments, setAssessments] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);

  useEffect(() => {
    fetchAssessments();
  }, []);

  const fetchAssessments = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return;

      const { data, error } = await supabase
        .from("assessments")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", {
          ascending: false,
        });

      if (error) throw error;

      setAssessments(data || []);

      const { data: reportData } = await supabase
        .from("reports")
        .select("*")
        .eq("user_id", user.id);

      setReports(reportData || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-6">
        <div className="text-center">
          <div className="mx-auto h-14 w-14 animate-spin rounded-full border-4 border-blue-500/20 border-t-blue-600 dark:border-t-blue-400" />

          <p className="mt-6 font-sans text-lg text-muted-foreground">
            Loading Assessments...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background px-5 py-8 text-foreground transition-colors duration-300 sm:px-8 md:px-12 md:py-10">
      {/* HEADER */}
      <div className="mb-10 md:mb-12">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-500/10 px-4 py-2 text-sm font-semibold text-blue-700 dark:text-blue-300">
          <ClipboardList className="h-4 w-4" />
          Assessment History
        </div>

        <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl md:text-5xl">
          Your Assessments
        </h1>

        <p className="mt-4 max-w-2xl font-sans text-base leading-relaxed text-muted-foreground sm:text-lg">
          Revisit your completed assessments, explore your identified traits,
          and access your previous career reports.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <div className="rounded-xl border border-border bg-card px-4 py-3 shadow-[0_2px_12px_rgba(30,41,59,0.05)] transition-colors duration-300 dark:shadow-[0_4px_16px_rgba(0,0,0,0.12)]">
            <p className="font-sans text-xs font-medium text-muted-foreground">
              Completed Assessments
            </p>
            <p className="mt-1 font-heading text-2xl font-bold text-foreground">
              {assessments.length}
            </p>
          </div>
        </div>
      </div>

      {/* EMPTY STATE */}
      {assessments.length === 0 && (
        <section className="relative overflow-hidden rounded-3xl border border-border bg-card p-8 text-center shadow-sm transition-colors duration-300 sm:p-12">
          <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-violet-500/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-emerald-500/10 blur-3xl" />

          <div className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-500/15 via-emerald-500/15 to-violet-500/15">
            <Brain className="h-10 w-10 text-blue-600 dark:text-blue-400" />
          </div>

          <h2 className="relative mt-7 font-heading text-2xl font-bold text-foreground sm:text-3xl">
            No Assessments Yet
          </h2>

          <p className="relative mx-auto mt-3 max-w-md font-sans leading-relaxed text-muted-foreground">
            Your career journey starts here. Complete an assessment to begin
            building your personal career profile.
          </p>

          <Button asChild variant="primary" size="lg" className="relative mt-8">
            <Link href="/explore">
              Explore Assessments
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </section>
      )}

      {/* ASSESSMENTS GRID */}
      {assessments.length > 0 && (
        <div className="grid gap-6 lg:grid-cols-2 xl:gap-8">
          {assessments.map((assessment) => {
            const report = reports.find(
              (item) => item.assessment_id === assessment.id
            );

            return (
              <article
                key={assessment.id}
                className="group relative overflow-hidden rounded-3xl border border-border bg-card p-6 shadow-[0_2px_12px_rgba(30,41,59,0.06)] transition-[border-color,box-shadow] duration-500 hover:border-violet-500/30 hover:shadow-[0_10px_28px_-12px_rgba(37,99,235,0.16)] dark:shadow-[0_4px_16px_rgba(0,0,0,0.12)] dark:hover:shadow-[0_8px_24px_-10px_rgba(0,0,0,0.3)] sm:p-8"
              >
                {/* SUBTLE CARD GLOW */}
                <div className="pointer-events-none absolute right-0 top-0 h-36 w-36 rounded-full bg-gradient-to-br from-blue-500/10 via-emerald-500/10 to-violet-500/10 opacity-60 blur-3xl transition-opacity duration-500 group-hover:opacity-100" />

                <div className="relative flex items-start justify-between gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500/15 via-emerald-500/10 to-violet-500/15">
                    <FileText className="h-7 w-7 text-blue-600 dark:text-blue-400" />
                  </div>

                  {report ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 font-sans text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      Report Ready
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/20 bg-amber-500/10 px-3 py-1.5 font-sans text-xs font-semibold text-amber-700 dark:text-amber-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                      Report Pending
                    </span>
                  )}
                </div>

                <div className="relative mt-6">
                  <h2 className="break-words font-heading text-2xl font-bold text-foreground sm:text-3xl">
                    {assessment.test_type}
                  </h2>

                  {assessment.domain && (
                    <p className="mt-2 font-sans font-semibold text-violet-600 dark:text-violet-400">
                      {assessment.domain}
                    </p>
                  )}
                </div>

                <div className="relative mt-7 space-y-4 border-t border-border pt-6">
                  <div className="flex items-center gap-3 font-sans text-sm text-muted-foreground">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-500/10">
                      <Calendar className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    </div>

                    <span>
                      {new Date(
                        assessment.created_at
                      ).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 font-sans text-sm text-muted-foreground">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10">
                      <Brain className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    </div>

                    <span className="min-w-0 break-words">
                      {assessment.traits?.length
                        ? `${assessment.traits
                            .slice(0, 3)
                            .join(" • ")}${
                            assessment.traits.length > 3
                              ? ` + ${assessment.traits.length - 3}`
                              : ""
                          } Traits Identified`
                        : "No traits recorded"}
                    </span>
                  </div>
                </div>

                <div className="relative mt-7 border-t border-border pt-6">
                  {report ? (
                    <Button
                      asChild
                      variant="link"
                      className="gap-2 px-3 py-2 hover:gap-3"
                    >
                      <Link href={`/results?id=${report.id}`}>
                        View Report
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </Button>
                  ) : (
                    <Button
                      asChild
                      variant="default"
                      className="border border-blue-500/20 shadow-sm"
                    >
                      <Link href={`/results?assessmentId=${assessment.id}`}>
                        <Sparkles className="h-4 w-4" />
                        Generate Report
                        <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                      </Link>
                    </Button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}