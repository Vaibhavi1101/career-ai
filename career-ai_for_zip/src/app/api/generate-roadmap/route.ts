import { NextRequest, NextResponse } from "next/server";
import { createAuthenticatedSupabase } from "@/lib/supabase-server";

type RoadmapStep = {
  title: string;
  description: string;
  duration: string;
  resources: string[];
  completed: boolean;
};

type ContextSnapshot = {
  schema_version: number;
  captured_at: string;
  career: string;
  grade: unknown;
  stream: unknown;
  career_goal: unknown;
  overall_summary: unknown;
  career_recommendations: unknown;
};

const CONTEXT_FIELDS = [
  "grade",
  "stream",
  "career_goal",
  "overall_summary",
  "career_recommendations",
] as const;

const CONTEXT_LABELS: Record<
  (typeof CONTEXT_FIELDS)[number],
  string
> = {
  grade: "Education level",
  stream: "Academic stream",
  career_goal: "Career goal",
  overall_summary: "Overall assessment profile",
  career_recommendations: "Career recommendations",
};

// Normalize object keys so equivalent profile data compares consistently.
function normalizeValue(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(normalizeValue);
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([key, item]) => [key, normalizeValue(item)])
    );
  }

  return value ?? null;
}

function valuesMatch(a: unknown, b: unknown): boolean {
  return (
    JSON.stringify(normalizeValue(a)) ===
    JSON.stringify(normalizeValue(b))
  );
}

function createContextSnapshot(
  profile: Record<string, any>,
  career: string
): ContextSnapshot {
  return {
    schema_version: 1,
    captured_at: new Date().toISOString(),
    career,
    grade: profile.grade ?? null,
    stream: profile.stream ?? null,
    career_goal: profile.career_goal ?? null,
    overall_summary: profile.overall_summary ?? null,
    career_recommendations:
      profile.career_recommendations ?? null,
  };
}

function getChangedFields(
  previous: Record<string, any>,
  current: ContextSnapshot
): string[] {
  return CONTEXT_FIELDS
    .filter(
      (field) =>
        !valuesMatch(previous[field], current[field])
    )
    .map((field) => CONTEXT_LABELS[field]);
}

function getSnapshotTime(journey: Record<string, any>): number {
  const capturedAt = journey.context_snapshot?.captured_at;

  if (typeof capturedAt === "string") {
    const timestamp = new Date(capturedAt).getTime();

    if (Number.isFinite(timestamp)) return timestamp;
  }

  return 0;
}

// Prefer the latest approved context version.
// For legacy journeys without snapshots, use progress as a fallback.
function sortJourneys(a: any, b: any): number {
  const snapshotDifference =
    getSnapshotTime(b) - getSnapshotTime(a);

  if (snapshotDifference !== 0) {
    return snapshotDifference;
  }

  if (a.status !== b.status) {
    return a.status === "active" ? -1 : 1;
  }

  const progressDifference =
    (Number(b.completed_steps) || 0) -
    (Number(a.completed_steps) || 0);

  if (progressDifference !== 0) {
    return progressDifference;
  }

  return (
    new Date(b.created_at).getTime() -
    new Date(a.created_at).getTime()
  );
}

async function activateJourney(
  supabase: any,
  userId: string,
  journeyId: string
) {
  const now = new Date().toISOString();

  const { data: restoredJourney, error: restoreError } =
    await supabase
      .from("journeys")
      .update({
        status: "active",
        updated_at: now,
      })
      .eq("id", journeyId)
      .eq("user_id", userId)
      .select("*")
      .single();

  if (restoreError || !restoredJourney) {
    console.error("Journey restoration failed:", restoreError);
    throw new Error("Unable to restore your existing career journey.");
  }

  const { error: archiveError } = await supabase
    .from("journeys")
    .update({
      status: "archived",
      updated_at: now,
    })
    .eq("user_id", userId)
    .eq("status", "active")
    .neq("id", journeyId);

  if (archiveError) {
    console.error("Previous journey archive failed:", archiveError);
    throw new Error("Could not safely restore your previous career journey.");
  }

  return restoredJourney;
}

function validateRoadmap(
  rawRoadmap: unknown
): RoadmapStep[] | null {
  if (
    !Array.isArray(rawRoadmap) ||
    rawRoadmap.length < 1 ||
    rawRoadmap.length > 20
  ) {
    return null;
  }

  const roadmap: RoadmapStep[] = [];

  for (const rawStep of rawRoadmap) {
    const step = rawStep as Record<string, unknown>;

    if (
      !step ||
      typeof step.title !== "string" ||
      typeof step.description !== "string"
    ) {
      return null;
    }

    roadmap.push({
      title: step.title,
      description: step.description,
      duration:
        typeof step.duration === "string"
          ? step.duration
          : "To be determined",
      resources: Array.isArray(step.resources)
        ? step.resources.filter(
            (resource): resource is string =>
              typeof resource === "string"
          )
        : [],
      completed: false,
    });
  }

  return roadmap;
}

async function generateRoadmap(
  profile: Record<string, any>,
  selectedCareer: string
): Promise<RoadmapStep[]> {
  const prompt = `
You are CareerAI.

Generate a detailed, practical, beginner-friendly career roadmap personalized to the user's CURRENT profile.

This may be an updated roadmap. Account for the user's current education level, academic stream, career goal, assessment profile, and career recommendations.

USER PROFILE

Overall Summary:
${profile.overall_summary || "Not available"}

Selected Career:
${selectedCareer}

Career Goal:
${profile.career_goal || "Not available"}

Grade:
${profile.grade || "Not available"}

Stream:
${profile.stream || "Not available"}

Bio:
${profile.bio || "Not available"}

Career Recommendations:
${JSON.stringify(profile.career_recommendations || [], null, 2)}

The roadmap should:
- Begin from the user's current level.
- Progress logically from beginner to advanced.
- Include technical and soft skills where relevant.
- Include practical projects.
- Mention useful certifications where relevant.
- Include internships or practical experience where appropriate.
- End with portfolio and job preparation.
- Avoid repeating steps that are no longer relevant to the user's current education level.

Return ONLY valid JSON in this format:

{
  "career": "${selectedCareer}",
  "roadmap": [
    {
      "title": "Step title",
      "description": "What the user should learn or do.",
      "duration": "2 Weeks",
      "resources": ["Resource 1", "Resource 2"],
      "completed": false
    }
  ]
}

The career field must exactly match "${selectedCareer}".
Return between 3 and 20 roadmap steps.
`;

  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    throw new Error("AI service is not configured.");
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
        model:
          process.env.OPENROUTER_MODEL ||
          "deepseek/deepseek-flash-latest",
        max_tokens: 3500,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "You are an expert AI career mentor. Return valid JSON only.",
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
    throw new Error("Failed to generate roadmap.");
  }

  const completion = await response.json();
  const content = completion.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error("No roadmap was returned.");
  }

  let roadmapData: {
    career?: unknown;
    roadmap?: unknown;
  };

  try {
    roadmapData = JSON.parse(content);
  } catch {
    throw new Error("The AI returned invalid JSON.");
  }

  const roadmap = validateRoadmap(roadmapData.roadmap);

  if (!roadmap) {
    throw new Error("The generated roadmap has an invalid structure.");
  }

  return roadmap;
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

    const supabase = auth.supabase;
    const userId = auth.user.id;

    let action = "check";

    try {
      const body = await req.json();
      if (body?.action === "update") {
        action = "update";
      }
    } catch {
      // Existing callers may send no request body.
      // Default behaviour remains checking/reusing a journey.
    }

    const { data: profile, error: profileError } =
      await supabase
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

    if (!profile.selected_career) {
      return NextResponse.json(
        { error: "Choose a career before generating a roadmap." },
        { status: 400 }
      );
    }

    const selectedCareer = profile.selected_career;
    const currentSnapshot = createContextSnapshot(
      profile,
      selectedCareer
    );

    // --------------------------------------------------
    // 1. FIND EXISTING JOURNEYS FOR THIS CAREER
    // --------------------------------------------------

    const { data: existingJourneys, error: journeyFetchError } =
      await supabase
        .from("journeys")
        .select("*")
        .eq("user_id", userId)
        .eq("career", selectedCareer);

    if (journeyFetchError) {
      console.error("Existing journey lookup failed:", journeyFetchError);

      return NextResponse.json(
        { error: "Unable to check your existing career journeys." },
        { status: 500 }
      );
    }

    const sortedJourneys = [...(existingJourneys || [])].sort(
      sortJourneys
    );

    const existingJourney = sortedJourneys[0] || null;

    // --------------------------------------------------
    // 2. EXISTING JOURNEY: ESTABLISH LEGACY BASELINE
    // --------------------------------------------------

    if (
      existingJourney &&
      !existingJourney.context_snapshot
    ) {
      // Older journeys have no historical snapshot.
      // Record today's context as their baseline without
      // changing the roadmap or its completed steps.
      const { data: baselineJourney, error: baselineError } =
        await supabase
          .from("journeys")
          .update({
            context_snapshot: currentSnapshot,
            updated_at: new Date().toISOString(),
          })
          .eq("id", existingJourney.id)
          .eq("user_id", userId)
          .select("*")
          .single();

      if (baselineError || !baselineJourney) {
        console.error("Journey baseline save failed:", baselineError);

        return NextResponse.json(
          { error: "Unable to save your journey's profile baseline." },
          { status: 500 }
        );
      }

      const restoredJourney = await activateJourney(
        supabase,
        userId,
        existingJourney.id
      );

      return NextResponse.json({
        success: true,
        reused: true,
        updateAvailable: false,
        baselineInitialized: true,
        journeyId: restoredJourney.id,
        roadmap: {
          career: selectedCareer,
          roadmap: restoredJourney.roadmap,
        },
      });
    }

    // --------------------------------------------------
    // 3. EXISTING JOURNEY: COMPARE CURRENT CONTEXT
    // --------------------------------------------------

    if (existingJourney) {
      const changedFields = getChangedFields(
        existingJourney.context_snapshot,
        currentSnapshot
      );

      if (action !== "update") {
        const restoredJourney = await activateJourney(
          supabase,
          userId,
          existingJourney.id
        );

        return NextResponse.json({
          success: true,
          reused: true,
          updateAvailable: changedFields.length > 0,
          changedFields,
          journeyId: restoredJourney.id,
          roadmap: {
            career: selectedCareer,
            roadmap: restoredJourney.roadmap,
          },
        });
      }

      // An explicit update request must have a real
      // material context change to act on.
      if (changedFields.length === 0) {
        const restoredJourney = await activateJourney(
          supabase,
          userId,
          existingJourney.id
        );

        return NextResponse.json({
          success: true,
          updated: false,
          reused: true,
          updateAvailable: false,
          journeyId: restoredJourney.id,
          roadmap: {
            career: selectedCareer,
            roadmap: restoredJourney.roadmap,
          },
        });
      }

      // --------------------------------------------------
      // 4. EXPLICITLY APPROVED UPDATE: GENERATE NEW VERSION
      // --------------------------------------------------

      const updatedRoadmap = await generateRoadmap(
        profile,
        selectedCareer
      );

      const newJourney = {
        user_id: userId,
        career: selectedCareer,
        roadmap: updatedRoadmap,
        completed_steps: 0,
        total_steps: updatedRoadmap.length,
        status: "active",
        context_snapshot: currentSnapshot,
      };

      const { data: insertedJourney, error: insertError } =
        await supabase
          .from("journeys")
          .insert(newJourney)
          .select("*")
          .single();

      if (insertError || !insertedJourney) {
        console.error("Updated journey insert failed:", insertError);

        return NextResponse.json(
          { error: "Failed to save the updated roadmap." },
          { status: 500 }
        );
      }

      // Only archive the previous active journey after
      // the new version has been successfully saved.
      const { error: archiveError } = await supabase
        .from("journeys")
        .update({
          status: "archived",
          updated_at: new Date().toISOString(),
        })
        .eq("user_id", userId)
        .eq("status", "active")
        .neq("id", insertedJourney.id);

      if (archiveError) {
        console.error("Previous journey archive failed:", archiveError);

        const { error: rollbackError } = await supabase
          .from("journeys")
          .delete()
          .eq("id", insertedJourney.id)
          .eq("user_id", userId);

        if (rollbackError) {
          console.error("Updated journey rollback failed:", rollbackError);
        }

        return NextResponse.json(
          { error: "Could not safely replace the previous journey." },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        updated: true,
        reused: false,
        updateAvailable: false,
        previousJourneyId: existingJourney.id,
        journeyId: insertedJourney.id,
        roadmap: {
          career: selectedCareer,
          roadmap: updatedRoadmap,
        },
      });
    }

    // --------------------------------------------------
    // 5. NO EXISTING JOURNEY: GENERATE FIRST VERSION
    // --------------------------------------------------

    const roadmap = await generateRoadmap(
      profile,
      selectedCareer
    );

    const newJourney = {
      user_id: userId,
      career: selectedCareer,
      roadmap,
      completed_steps: 0,
      total_steps: roadmap.length,
      status: "active",
      context_snapshot: currentSnapshot,
    };

    const { data: insertedJourney, error: insertError } =
      await supabase
        .from("journeys")
        .insert(newJourney)
        .select("*")
        .single();

    if (insertError || !insertedJourney) {
      console.error("Journey insert failed:", insertError);

      return NextResponse.json(
        { error: "Failed to save the new roadmap." },
        { status: 500 }
      );
    }

    const { error: archiveError } = await supabase
      .from("journeys")
      .update({
        status: "archived",
        updated_at: new Date().toISOString(),
      })
      .eq("user_id", userId)
      .eq("status", "active")
      .neq("id", insertedJourney.id);

    if (archiveError) {
      console.error("Previous journey archive failed:", archiveError);

      const { error: rollbackError } = await supabase
        .from("journeys")
        .delete()
        .eq("id", insertedJourney.id)
        .eq("user_id", userId);

      if (rollbackError) {
        console.error("Journey rollback failed:", rollbackError);
      }

      return NextResponse.json(
        { error: "Could not safely replace the previous journey." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      reused: false,
      updateAvailable: false,
      journeyId: insertedJourney.id,
      roadmap: {
        career: selectedCareer,
        roadmap,
      },
    });
  } catch (error: any) {
    console.error("Generate roadmap error:", error);

    return NextResponse.json(
      {
        error:
          error?.message || "Internal server error.",
      },
      { status: 500 }
    );
  }
}