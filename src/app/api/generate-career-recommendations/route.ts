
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

    const supabase = auth.supabase;
    const userId = auth.user.id;

    // The user ID comes from the verified token, never the request body.
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();

    if (profileError || !profile) {
      console.error("Profile fetch failed:", profileError);

      return NextResponse.json(
        { error: "Profile not found." },
        { status: 404 }
      );
    }

    const { data: reports, error: reportsError } = await supabase
      .from("reports")
      .select("assessment_id, report")
      .eq("user_id", userId);

    if (reportsError) {
      console.error("Reports fetch failed:", reportsError);

      return NextResponse.json(
        { error: "Could not fetch assessment reports." },
        { status: 500 }
      );
    }

    if (!reports?.length) {
      return NextResponse.json(
        { error: "Complete an assessment before generating recommendations." },
        { status: 400 }
      );
    }

    // Get assessment names so recommendations can show where they came from.
    const assessmentIds = [
      ...new Set(
        reports
          .map((report) => report.assessment_id)
          .filter(Boolean)
      ),
    ];

    const assessmentNames: Record<string, string> = {};

    if (assessmentIds.length > 0) {
      const { data: assessments, error: assessmentsError } = await supabase
        .from("assessments")
        .select("id, test_type, domain")
        .in("id", assessmentIds);

      if (assessmentsError) {
        console.error("Assessment lookup failed:", assessmentsError);
      } else {
        for (const assessment of assessments || []) {
          assessmentNames[assessment.id] =
            assessment.test_type ||
            assessment.domain ||
            "Assessment";
        }
      }
    }

    // Normalize career names so capitalization differences do not
    // create duplicate recommendations.
    const careerKey = (career: string) => career.trim().toLowerCase();

    const careerData = new Map<
      string,
      {
        career: string;
        frequency: number;
        recommendedBy: string[];
      }
    >();

    const strengths = new Set<string>();
    const growthAreas = new Set<string>();
    const workStyles: string[] = [];
    const personalitySummaries: string[] = [];

    for (const report of reports) {
      const data = report.report;

      if (!data || typeof data !== "object") continue;

      const assessmentName =
        assessmentNames[report.assessment_id] || "Assessment";

      // Count each unique career once per assessment report.
      if (Array.isArray(data.careerMatches)) {
        const careersInThisReport = new Map<string, string>();

        for (const item of data.careerMatches) {
          if (typeof item !== "string") continue;

          const career = item.trim();
          if (!career) continue;

          const key = careerKey(career);

          if (!careersInThisReport.has(key)) {
            careersInThisReport.set(key, career);
          }
        }

        for (const [key, career] of careersInThisReport) {
          const existing = careerData.get(key);

          if (existing) {
            existing.frequency += 1;

            if (!existing.recommendedBy.includes(assessmentName)) {
              existing.recommendedBy.push(assessmentName);
            }
          } else {
            careerData.set(key, {
              career,
              frequency: 1,
              recommendedBy: [assessmentName],
            });
          }
        }
      }

      if (Array.isArray(data.strengths)) {
        data.strengths.forEach((item: unknown) => {
          if (typeof item === "string" && item.trim()) {
            strengths.add(item.trim());
          }
        });
      }

      if (Array.isArray(data.growthAreas)) {
        data.growthAreas.forEach((item: unknown) => {
          if (typeof item === "string" && item.trim()) {
            growthAreas.add(item.trim());
          }
        });
      }

      if (typeof data.workStyle === "string" && data.workStyle.trim()) {
        workStyles.push(data.workStyle);
      }

      if (
        typeof data.personalitySummary === "string" &&
        data.personalitySummary.trim()
      ) {
        personalitySummaries.push(data.personalitySummary);
      }
    }

    const sortedCareers = Array.from(careerData.values())
      .sort((a, b) => b.frequency - a.frequency);

    if (sortedCareers.length === 0) {
      return NextResponse.json(
        { error: "Your reports do not contain career matches yet." },
        { status: 400 }
      );
    }

    const prompt = `
You are CareerAI.

You are given a user's assessment history.

Rank ONLY the careers provided below.
Do not invent new careers.
Use assessment frequency as one signal, not as proof of suitability.
Treat confidence as a heuristic ranking score, not a scientifically calibrated probability.

USER PROFILE

Overall Summary:
${profile.overall_summary || "Not available"}

Grade:
${profile.grade || "Not available"}

Stream:
${profile.stream || "Not available"}

Career Goal:
${profile.career_goal || "Not available"}

Bio:
${profile.bio || "Not available"}

Strengths:
${[...strengths].join(", ")}

Growth Areas:
${[...growthAreas].join(", ")}

Work Styles:
${workStyles.join("\n")}

Personality Summaries:
${personalitySummaries.join("\n")}

Career Frequencies:
${JSON.stringify(sortedCareers, null, 2)}

Return ONLY valid JSON in this format:

{
  "recommendations": [
    {
      "career": "Software Engineer",
      "confidence": 85,
      "recommendedBy": ["Interest Assessment", "Skills Assessment"],
      "reason": "A clear explanation based on the supplied evidence."
    }
  ]
}

Include only careers from the supplied career list.
The confidence value must be a number from 0 to 100.
`;

    const apiKey = process.env.OPENROUTER_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "AI service is not configured." },
        { status: 500 }
      );
    }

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
          max_tokens: 4000,
          response_format: { type: "json_object" },
          messages: [
            {
              role: "system",
              content:
                "You are an expert AI career counselor. Return valid JSON only.",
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
      console.error("OpenRouter error:", errorText);

      return NextResponse.json(
        { error: "Failed to generate recommendations." },
        { status: 502 }
      );
    }

    const completion = await response.json();
    const content = completion.choices?.[0]?.message?.content;

    if (typeof content !== "string" || !content.trim()) {
      console.error("OpenRouter returned empty recommendation content:", {
        model: completion?.model,
        finishReason: completion?.choices?.[0]?.finish_reason,
        usage: completion?.usage,
        refusal: completion?.choices?.[0]?.message?.refusal,
      });

      return NextResponse.json(
        { error: "The AI did not return recommendations. Please try again." },
        { status: 502 }
      );
    }

    let parsed: { recommendations?: unknown };

    try {
      parsed = JSON.parse(content);
    } catch {
      return NextResponse.json(
        { error: "The AI returned invalid JSON." },
        { status: 502 }
      );
    }

    if (!Array.isArray(parsed.recommendations)) {
      return NextResponse.json(
        { error: "Recommendations are missing or invalid." },
        { status: 502 }
      );
    }

    
    // Match AI recommendations against the complete source career list.
    // This prevents the AI from introducing unrelated careers.
    const allowedCareers = new Map(
      sortedCareers.map((item) => [
        careerKey(item.career),
        item,
      ])
    );

    // Store valid AI results by normalized career name.
    const aiRecommendations = new Map<
      string,
      {
        career?: string;
        confidence?: number;
        recommendedBy?: string[];
        reason?: string;
      }
    >();

    for (const item of parsed.recommendations) {
      if (
        !item ||
        typeof item !== "object" ||
        typeof item.career !== "string"
      ) {
        continue;
      }

      const key = careerKey(item.career);

      if (!allowedCareers.has(key) || aiRecommendations.has(key)) {
        continue;
      }

      aiRecommendations.set(key, item);
    }

    // Build the final list from ALL source careers, not just the
    // careers returned by the AI.
    const recommendations = sortedCareers
      .map((sourceCareer) => {
        const aiCareer = aiRecommendations.get(
          careerKey(sourceCareer.career)
        );

        const confidence =
          typeof aiCareer?.confidence === "number" &&
          Number.isFinite(aiCareer.confidence)
            ? Math.max(0, Math.min(100, aiCareer.confidence))
            : 0;

        return {
          career: sourceCareer.career,
          confidence,
          recommendedBy: sourceCareer.recommendedBy,
          reason:
            typeof aiCareer?.reason === "string"
              ? aiCareer.reason.trim()
              : "",
        };
      })
      .sort((a, b) => b.confidence - a.confidence);

    return NextResponse.json({ recommendations });
  } catch (error) {
    console.error("Career recommendations error:", error);

    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}