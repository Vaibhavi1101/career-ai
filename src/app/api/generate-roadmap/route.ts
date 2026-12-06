
import { NextRequest, NextResponse } from "next/server";
import { createAuthenticatedSupabase } from "@/lib/supabase-server";

type RoadmapStep = {
  title: string;
  description: string;
  duration: string;
  resources: string[];
  completed: boolean;
};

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

    if (!profile.selected_career) {
      return NextResponse.json(
        { error: "Choose a career before generating a roadmap." },
        { status: 400 }
      );
    }

    const selectedCareer = profile.selected_career;

    const prompt = `
You are CareerAI.

Generate a detailed, practical, beginner-friendly career roadmap personalized to the user's profile.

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

      return NextResponse.json(
        { error: "Failed to generate roadmap." },
        { status: 502 }
      );
    }

    const completion = await response.json();
    const content = completion.choices?.[0]?.message?.content;

    if (!content) {
      return NextResponse.json(
        { error: "No roadmap was returned." },
        { status: 502 }
      );
    }

    let roadmapData: { career?: unknown; roadmap?: unknown };

    try {
      roadmapData = JSON.parse(content);
    } catch {
      return NextResponse.json(
        { error: "The AI returned invalid JSON." },
        { status: 502 }
      );
    }

    if (
      !Array.isArray(roadmapData.roadmap) ||
      roadmapData.roadmap.length < 1 ||
      roadmapData.roadmap.length > 20
    ) {
      return NextResponse.json(
        { error: "The generated roadmap has an invalid structure." },
        { status: 502 }
      );
    }

    const roadmap: RoadmapStep[] = [];

    for (const step of roadmapData.roadmap) {
      if (
        !step ||
        typeof step.title !== "string" ||
        typeof step.description !== "string"
      ) {
        return NextResponse.json(
          { error: "A roadmap step is missing required information." },
          { status: 502 }
        );
      }

      roadmap.push({
        title: step.title,
        description: step.description,
        duration:
          typeof step.duration === "string" ? step.duration : "To be determined",
        resources: Array.isArray(step.resources)
          ? step.resources.filter(
              (resource: unknown): resource is string =>
                typeof resource === "string"
            )
          : [],
        completed: false,
      });
    }

    // Always use the career selected in the verified user's profile.
    const newJourney = {
      user_id: userId,
      career: selectedCareer,
      roadmap,
      completed_steps: 0,
      total_steps: roadmap.length,
      status: "active",
    };

    // Insert the new journey first, so a failed AI generation or insert
    // does not archive the user's existing active journey.
    const { data: insertedJourney, error: insertError } = await supabase
      .from("journeys")
      .insert(newJourney)
      .select("id")
      .single();

    if (insertError || !insertedJourney) {
      console.error("Journey insert failed:", insertError);

      return NextResponse.json(
        { error: "Failed to save the new roadmap." },
        { status: 500 }
      );
    }

    // Archive previous active journeys, excluding the new journey.
    const { error: archiveError } = await supabase
      .from("journeys")
      .update({ status: "archived" })
      .eq("user_id", userId)
      .eq("status", "active")
      .neq("id", insertedJourney.id);

    if (archiveError) {
      console.error("Previous journey archive failed:", archiveError);

      // Best-effort rollback of the new row.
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
      roadmap: {
        career: selectedCareer,
        roadmap,
      },
    });
  } catch (error) {
    console.error("Generate roadmap error:", error);

    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}