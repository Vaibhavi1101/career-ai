
import { NextRequest, NextResponse } from "next/server";
import { createAuthenticatedSupabase } from "@/lib/supabase-server";

function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.every((item) => typeof item === "string")
  );
}

function parseAIJson(content: string): Record<string, unknown> {
  // First, try parsing the response exactly as returned.
  try {
    const parsed: unknown = JSON.parse(content);

    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
  } catch {
    // Continue with cleanup below.
  }

  // Remove Markdown code fences if the model included them.
  const cleaned = content
    .replace(/```(?:json)?/gi, "")
    .trim();

  try {
    const parsed: unknown = JSON.parse(cleaned);

    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
  } catch {
    // Continue with extraction below.
  }

  // Try extracting a JSON object surrounded by explanatory text.
  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");

  if (firstBrace !== -1 && lastBrace > firstBrace) {
    const extracted = cleaned.slice(firstBrace, lastBrace + 1);
    const parsed: unknown = JSON.parse(extracted);

    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
  }

  throw new Error("Could not parse a valid JSON object from AI response.");
}

export async function POST(req: NextRequest) {
  try {
    const auth = await createAuthenticatedSupabase(req);

    if (!auth.user || !auth.supabase) {
      return NextResponse.json(
        { error: auth.error || "Unauthorized." },
        { status: 401 }
      );
    }

    const body = await req.json().catch(() => null);

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Invalid request body." },
        { status: 400 }
      );
    }

    const { answers, domain, traits, testType } = body;

    if (
      !answers ||
      typeof answers !== "object" ||
      Array.isArray(answers) ||
      typeof domain !== "string" ||
      !domain.trim() ||
      typeof testType !== "string" ||
      !testType.trim() ||
      !isStringArray(traits)
    ) {
      return NextResponse.json(
        { error: "Assessment data is incomplete or invalid." },
        { status: 400 }
      );
    }

    if (
      domain.length > 200 ||
      testType.length > 200 ||
      traits.length > 100
    ) {
      return NextResponse.json(
        { error: "Assessment data exceeds the allowed limits." },
        { status: 400 }
      );
    }

    const answersJson = JSON.stringify(answers);

    if (answersJson.length > 30000) {
      return NextResponse.json(
        { error: "Assessment answers are too large." },
        { status: 413 }
      );
    }

    const apiKey = process.env.OPENROUTER_API_KEY;
    const model = process.env.OPENROUTER_MODEL;

    if (!apiKey || !model) {
      console.error(
        "OpenRouter configuration missing:",
        {
          hasApiKey: Boolean(apiKey),
          hasModel: Boolean(model),
        }
      );

      return NextResponse.json(
        { error: "AI service is not configured correctly." },
        { status: 500 }
      );
    }

    const traitSummary = [...new Set(traits)].join(", ");

    const prompt = `
You are an advanced AI career guidance expert.

Analyze the following student career assessment results and generate a personalized career report.

ASSESSMENT TYPE:
${testType}

ASSESSMENT DOMAIN:
${domain}

DOMINANT TRAITS:
${traitSummary}

USER ANSWERS:
${JSON.stringify(answers, null, 2)}

Generate a career guidance report containing:

1. personalitySummary
- Analyze personality patterns and behavioral tendencies.
- Explain work style and mindset.

2. strengths
- List 5–8 strongest traits or abilities.
- Keep each item concise.

3. careerMatches
- Suggest suitable career paths or domains.
- Return career names as strings.

4. growthAreas
- Mention possible weaknesses or challenges constructively.

5. workStyle
- Explain suitable environments and collaboration style.

6. certifications
- Suggest practical, relevant certifications.

7. exams
- Suggest realistic entrance exams or career-related evaluations.

8. roadmap
- Provide practical learning and development suggestions.
- Return an array of strings.

Avoid generic motivational language and repeated points.
Be specific, supportive, and realistic.

Return exactly one valid JSON object.
Do not include Markdown fences or explanatory text.

Use this exact structure:

{
  "personalitySummary": "",
  "strengths": [],
  "careerMatches": [],
  "growthAreas": [],
  "workStyle": "",
  "certifications": [],
  "exams": [],
  "roadmap": []
}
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
          model,
          max_tokens: 6000,
          response_format: { type: "json_object" },
          messages: [
            {
              role: "system",
              content:
                "You are an expert career guidance assistant. Return one valid JSON object only. Follow the requested JSON structure exactly.",
            },
            {
              role: "user",
              content: prompt,
            },
          ],
          temperature: 0.4,
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();

      console.error("OpenRouter report API error:", {
        status: response.status,
        model,
        error: errorText.slice(0, 2000),
      });

      return NextResponse.json(
        { error: "Failed to generate the assessment report." },
        { status: 502 }
      );
    }

    const data = await response.json();

    const choice = data?.choices?.[0];
    const message = choice?.message;
    const content = message?.content;
    const finishReason = choice?.finish_reason;

    if (typeof content !== "string" || !content.trim()) {
      console.error("OpenRouter returned empty report content:", {
        model,
        finishReason,
        refusal: message?.refusal,
      });

      return NextResponse.json(
        { error: "The AI did not return a report. Please try again." },
        { status: 502 }
      );
    }

    if (finishReason === "length") {
      console.error("AI report response was truncated:", {
        model,
        finishReason,
        usage: data?.usage,
      });

      return NextResponse.json(
        {
          error:
            "The AI report was cut short. Please try generating it again.",
        },
        { status: 502 }
      );
    }

    let parsed: Record<string, unknown>;

    try {
      parsed = parseAIJson(content);
    } catch (error) {
      console.error("AI report JSON parsing failed:", {
        model,
        finishReason,
        contentPreview: content.slice(0, 1500),
        usage: data?.usage,
        parsingError:
          error instanceof Error ? error.message : "Unknown parsing error",
      });

      return NextResponse.json(
        {
          error:
            "The AI returned an incorrectly formatted report. Please try again.",
        },
        { status: 502 }
      );
    }

    if (
      typeof parsed.personalitySummary !== "string" ||
      !parsed.personalitySummary.trim() ||
      !isStringArray(parsed.careerMatches)
    ) {
      console.error("AI report has an invalid required structure:", {
        model,
        returnedKeys: Object.keys(parsed),
        personalitySummaryType: typeof parsed.personalitySummary,
        careerMatchesIsArray: Array.isArray(parsed.careerMatches),
      });

      return NextResponse.json(
        { error: "The AI returned an incomplete assessment report." },
        { status: 502 }
      );
    }

    const report = {
      personalitySummary: parsed.personalitySummary,
      strengths: isStringArray(parsed.strengths)
        ? parsed.strengths
        : [],
      careerMatches: parsed.careerMatches,
      growthAreas: isStringArray(parsed.growthAreas)
        ? parsed.growthAreas
        : [],
      workStyle:
        typeof parsed.workStyle === "string"
          ? parsed.workStyle
          : "",
      certifications: isStringArray(parsed.certifications)
        ? parsed.certifications
        : [],
      exams: isStringArray(parsed.exams)
        ? parsed.exams
        : [],
      roadmap: isStringArray(parsed.roadmap)
        ? parsed.roadmap
        : [],
    };

    return NextResponse.json(report);
  } catch (error) {
    console.error("Generate report error:", error);

    return NextResponse.json(
      { error: "Something went wrong while generating the report." },
      { status: 500 }
    );
  }
}