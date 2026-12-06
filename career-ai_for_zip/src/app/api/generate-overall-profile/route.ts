
import { NextRequest, NextResponse } from "next/server";
import { createAuthenticatedSupabase } from "@/lib/supabase-server";

export async function POST(req: NextRequest) {
  try {
    const auth = await createAuthenticatedSupabase(req);

    if (!auth.user || !auth.supabase) {
      return NextResponse.json(
        { error: auth.error || "Unauthorized." },
        { status: 401 }
      );
    }

    // Ignore client-supplied summaries.
    // Retrieve only reports belonging to the verified user.
    const { data: reports, error: reportsError } = await auth.supabase
      .from("reports")
      .select("report")
      .eq("user_id", auth.user.id);

    if (reportsError) {
      console.error("Could not fetch reports:", reportsError);

      return NextResponse.json(
        { error: "Could not retrieve your assessment reports." },
        { status: 500 }
      );
    }

    const summaries = (reports || [])
      .map((item) => {
        const report = item.report as
          | { personalitySummary?: unknown }
          | null;

        return typeof report?.personalitySummary === "string"
          ? report.personalitySummary.trim()
          : "";
      })
      .filter(Boolean)
      .slice(0, 100);

    if (summaries.length === 0) {
      return NextResponse.json(
        { error: "No assessment summaries are available yet." },
        { status: 400 }
      );
    }

    const apiKey = process.env.OPENROUTER_API_KEY;

    if (!apiKey) {
      console.error("OPENROUTER_API_KEY is not configured.");

      return NextResponse.json(
        { error: "AI service is not configured." },
        { status: 500 }
      );
    }

    const prompt = `
You are CareerAI.

Below are summaries from a student's completed career assessments.

Generate a concise Overall Career Profile.

Requirements:
- Write 4–5 sentences.
- Mention recurring strengths.
- Mention recurring personality patterns.
- Mention suitable career directions.
- Be professional, realistic, and encouraging.
- Do not claim certainty beyond what the assessment summaries support.
- Do not invent personal information.

ASSESSMENT SUMMARIES:

${summaries.join("\n\n")}
`;

    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model:process.env.OPENROUTER_MODEL || "deepseek/deepseek-flash-latest",
          max_tokens: 600,
          messages: [
            {
              role: "system",
              content:
                "You are a careful and supportive career guidance assistant.",
            },
            {
              role: "user",
              content: prompt,
            },
          ],
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("OpenRouter profile error:", errorText);

      return NextResponse.json(
        { error: "Failed to generate your overall profile." },
        { status: 502 }
      );
    }

    const data = await response.json();
    const summary = data?.choices?.[0]?.message?.content;

    if (typeof summary !== "string" || !summary.trim()) {
      return NextResponse.json(
        { error: "No overall profile was returned." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      summary: summary.trim(),
    });
  } catch (error) {
    console.error("Generate overall profile error:", error);

    return NextResponse.json(
      { error: "Something went wrong while generating your profile." },
      { status: 500 }
    );
  }
}
