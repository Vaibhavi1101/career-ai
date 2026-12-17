"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { supabase } from "@/lib/supabase";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import { tests } from "@/data/tests";

import {
  Brain,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

function TestContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const requestedType = searchParams.get("type");

  const type =
    requestedType && requestedType in tests
      ? (requestedType as keyof typeof tests)
      : "personality";

  const test = tests[type];
  const questions = test.questions;

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedOption, setSelectedOption] = useState<any>(null);
  const [answers, setAnswers] = useState<any>({});
  const [submitting, setSubmitting] = useState(false);

  const question = questions[currentQuestion];
  const progress = ((currentQuestion + 1) / questions.length) * 100;

  const saveCurrentAnswer = () => ({
    question: question.question,
    answer: selectedOption.text,
    traits: selectedOption.traits,
  });

  const handleNext = () => {
    if (!selectedOption || submitting) return;

    const updatedAnswers = {
      ...answers,
      [question.id]: saveCurrentAnswer(),
    };

    setAnswers(updatedAnswers);

    if (currentQuestion < questions.length - 1) {
      const nextIndex = currentQuestion + 1;
      const nextQuestion = questions[nextIndex];

      setCurrentQuestion(nextIndex);

      const existingAnswer = updatedAnswers[nextQuestion.id];

      if (existingAnswer) {
        const matchedOption = nextQuestion.options.find(
          (option: any) => option.text === existingAnswer.answer
        );

        setSelectedOption(matchedOption || null);
      } else {
        setSelectedOption(null);
      }
    }
  };

  const handlePrevious = () => {
    if (currentQuestion <= 0 || submitting) return;

    const previousIndex = currentQuestion - 1;
    const previousQuestion = questions[previousIndex];
    const previousAnswer = answers[previousQuestion.id];

    setCurrentQuestion(previousIndex);

    if (previousAnswer) {
      const matchedOption = previousQuestion.options.find(
        (option: any) => option.text === previousAnswer.answer
      );

      setSelectedOption(matchedOption || null);
    } else {
      setSelectedOption(null);
    }
  };

  const handleSubmit = async () => {
    if (!selectedOption || submitting) return;

    const updatedAnswers = {
      ...answers,
      [question.id]: saveCurrentAnswer(),
    };

    const updatedTraits = Array.from(
      new Set(
        Object.values(updatedAnswers).flatMap(
          (answer: any) => answer.traits || []
        )
      )
    );

    try {
      setSubmitting(true);

      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError) {
        throw authError;
      }

      const user = authData.user;

      if (!user) {
        localStorage.setItem(
          "pendingAssessment",
          JSON.stringify({
            answers: updatedAnswers,
            traits: updatedTraits,
            domain: test.title,
            testType: type,
          })
        );

        router.push("/login");
        return;
      }

      const { error } = await supabase
        .from("assessments")
        .insert([
          {
            user_id: user.id,
            domain: test.title,
            test_type: type,
            answers: updatedAnswers,
            traits: updatedTraits,
          },
        ]);

      if (error) {
        throw error;
      }

      router.push("/results");
    } catch (err) {
      console.error("Assessment submission failed:", err);

      alert(
        err instanceof Error
          ? err.message
          : "Something went wrong while saving your assessment. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-background px-4 py-10 text-foreground transition-colors duration-500 sm:px-6 sm:py-14">
        <div className="mx-auto max-w-5xl">

          {/* HEADER */}
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-500/10 px-4 py-2 font-sans text-sm font-semibold text-blue-700 dark:text-blue-300">
                <Brain className="h-4 w-4" />
                {test.title || "CareerAI Assessment"}
              </div>

              <h1 className="mt-5 font-heading text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl md:text-5xl">
                Discover Your Strengths & Career Fit
              </h1>

              <p className="mt-4 font-sans text-base leading-relaxed text-muted-foreground sm:text-lg">
                Choose the option that best reflects you. There are no
                right or wrong answers.
              </p>
            </div>

            {/* QUESTION COUNT */}
            <div className="flex shrink-0 items-center gap-4 rounded-2xl border border-border bg-card px-5 py-4 shadow-sm transition-all duration-300 hover:border-blue-500/30 hover:shadow-md">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 via-[#087568] to-violet-700 text-white shadow-sm">
                <Brain className="h-5 w-5" />
              </div>

              <div>
                <p className="font-sans text-sm text-muted-foreground">
                  Question
                </p>

                <p className="font-heading text-2xl font-bold tabular-nums">
                  {currentQuestion + 1}
                  <span className="text-muted-foreground">
                    {" "}/ {questions.length}
                  </span>
                </p>
              </div>
            </div>
          </div>

          {/* PROGRESS */}
          <div className="mt-9 rounded-2xl border border-border bg-card p-5 shadow-sm transition-colors duration-500 sm:p-6">
            <div className="mb-3 flex items-center justify-between gap-3 font-sans text-sm">
              <span className="font-semibold text-foreground">
                Your progress
              </span>

              <span className="font-bold tabular-nums text-blue-600 dark:text-blue-400">
                {Math.round(progress)}%
              </span>
            </div>

            <div
              className="h-3 w-full overflow-hidden rounded-full bg-muted"
              role="progressbar"
              aria-valuenow={Math.round(progress)}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Assessment progress"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-600 via-[#087568] to-violet-600 transition-all duration-700 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="mt-3 flex justify-between font-sans text-xs text-muted-foreground">
              <span>Question 1</span>
              <span>Question {questions.length}</span>
            </div>
          </div>

          {/* QUESTION CARD */}
          <section
            className="mt-8 rounded-[28px] border border-border bg-card p-6 shadow-xl shadow-blue-950/5 transition-colors duration-500 dark:shadow-black/20 sm:p-9 md:rounded-[36px] md:p-12"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400">
                <Sparkles className="h-5 w-5" />
              </div>

              <div>
                <p className="font-sans text-xs font-bold uppercase tracking-[0.18em] text-violet-600 dark:text-violet-400">
                  Assessment question
                </p>

                <p className="mt-1 font-sans text-sm text-muted-foreground">
                  Select one answer to continue
                </p>
              </div>
            </div>

            <h2 className="mt-8 font-heading text-2xl font-bold leading-snug sm:text-3xl md:text-4xl">
              {question.question}
            </h2>

            {/* OPTIONS */}
            <div className="mt-9 grid gap-4">
              {question.options.map((option: any, index: number) => {
                const isSelected = selectedOption?.id === option.id;

                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedOption(option)}
                    disabled={submitting}
                    className={`group flex w-full items-start gap-4 rounded-2xl border p-5 text-left transition-all duration-300 sm:p-6 ${
                      isSelected
                        ? "border-blue-500 bg-blue-500/10 shadow-md shadow-blue-950/5 ring-1 ring-blue-500/30 dark:border-blue-400 dark:bg-blue-400/10"
                        : "border-border bg-background hover:border-blue-400/60 hover:bg-muted/60 hover:shadow-md"
                    } disabled:cursor-not-allowed disabled:opacity-70`}
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-sans text-sm font-bold transition-all duration-300 ${
                        isSelected
                          ? "bg-gradient-to-br from-blue-600 via-[#087568] to-violet-700 text-white shadow-sm"
                          : "bg-muted text-muted-foreground group-hover:bg-blue-500/10 group-hover:text-blue-600 dark:group-hover:text-blue-400"
                      }`}
                    >
                      {String.fromCharCode(65 + index)}
                    </span>

                    <span className="flex-1 pt-1 font-sans text-base font-medium leading-relaxed text-foreground sm:text-lg">
                      {option.text}
                    </span>

                    <span className="mt-1 shrink-0">
                      {isSelected ? (
                        <CheckCircle2 className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                      ) : (
                        <span className="block h-5 w-5 rounded-full border-2 border-border transition-colors group-hover:border-blue-400" />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* NAVIGATION */}
            <div className="mt-10 flex flex-col-reverse gap-4 border-t border-border pt-7 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={handlePrevious}
                disabled={currentQuestion === 0 || submitting}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-border bg-background px-6 py-3.5 font-sans font-semibold text-foreground transition-all duration-300 hover:border-blue-400/60 hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-5 w-5" />
                Previous
              </button>

              {currentQuestion === questions.length - 1 ? (
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={!selectedOption || submitting}
                  className="group inline-flex items-center justify-center gap-3 rounded-2xl bg-gradient-to-br from-blue-700 via-[#087568] to-violet-800 px-7 py-4 font-sans font-bold text-white shadow-lg shadow-blue-950/20 transition-all duration-300 hover:-translate-y-0.5 hover:brightness-110 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
                >
                  {submitting ? "Saving Assessment..." : "Generate Report"}

                  {!submitting && (
                    <ChevronRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
                  )}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleNext}
                  disabled={!selectedOption || submitting}
                  className="group inline-flex items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-blue-700 to-violet-800 px-7 py-4 font-sans font-bold text-white shadow-lg shadow-blue-950/15 transition-all duration-300 hover:-translate-y-0.5 hover:brightness-110 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
                >
                  Next Question

                  <ChevronRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
                </button>
              )}
            </div>
          </section>

          <p className="mt-6 text-center font-sans text-sm leading-relaxed text-muted-foreground">
            Take your time. Your answers help us build a more meaningful
            picture of your career interests.
          </p>
        </div>
      </main>

      <Footer />
    </>
  );
}

export default function TestPage() {
  return (
    <Suspense
      fallback={
        <>
          <Navbar />
          <div className="flex min-h-[70vh] items-center justify-center bg-background px-6 transition-colors duration-500">
            <div className="flex flex-col items-center gap-4 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 via-[#087568] to-violet-700 text-white shadow-lg">
                <Brain className="h-6 w-6 animate-pulse" />
              </div>

              <p className="font-heading text-lg font-semibold text-muted-foreground">
                Loading your assessment...
              </p>
            </div>
          </div>
          <Footer />
        </>
      }
    >
      <TestContent />
    </Suspense>
  );
}