
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";

const sections = [
  {
    title: "1. About CareerAI",
    paragraphs: [
      "CareerAI is a platform designed to help students explore career possibilities through assessments, AI-generated insights, career recommendations and learning roadmaps.",
      "By accessing or using the platform, you agree to these Terms. If you do not agree, you should not use the service.",
    ],
  },
  {
    title: "2. Eligibility and Accounts",
    paragraphs: [
      "You are responsible for providing accurate information when creating an account and for keeping your login credentials secure.",
      "You are responsible for activity carried out through your account, subject to applicable law.",
      "If you are under the age at which you can legally consent to online services in your location, use CareerAI only with the involvement and permission of a parent or legal guardian where required by law.",
    ],
  },
  {
    title: "3. Assessments and AI-Generated Guidance",
    paragraphs: [
      "CareerAI provides interest, personality and skill assessments, along with AI-generated career reports, recommendations and roadmaps.",
      "These features are intended for educational exploration and general informational purposes. They are not professional psychological assessments, medical advice, financial advice, admissions advice or a guarantee of employment or career success.",
      "AI-generated information may contain errors, omissions or unsuitable recommendations. You should independently evaluate important decisions and seek qualified guidance when appropriate.",
      "Your results depend in part on the information you provide. Incomplete or inaccurate answers may affect the usefulness of the generated insights.",
    ],
  },
  {
    title: "4. Acceptable Use",
    paragraphs: [
      "You agree not to misuse the platform, attempt to gain unauthorized access, interfere with its operation, submit malicious content or use the service in a way that violates applicable law.",
      "You must not attempt to access another user's account, profile, assessment records or reports without authorization.",
    ],
  },
  {
    title: "5. Intellectual Property",
    paragraphs: [
      "The platform's design, branding, software and original content may be protected by applicable intellectual property laws.",
      "You may use the platform for its intended personal career-exploration purposes. You may not copy, redistribute, commercially exploit or reverse engineer protected parts of the service except where permitted by law or with appropriate permission.",
    ],
  },
  {
    title: "6. Third-Party Services",
    paragraphs: [
      "CareerAI relies on third-party services for functions such as authentication, data storage and AI generation.",
      "Your use of features that depend on those services may also be subject to the relevant providers' terms and policies. CareerAI is not responsible for the independent operation or policies of third-party services.",
    ],
  },
  {
    title: "7. Availability and Changes",
    paragraphs: [
      "Features may be changed, updated, interrupted or discontinued as the platform develops. We do not guarantee uninterrupted availability or that every AI-generated result will always be available.",
      "These Terms may be updated as the service evolves. The published version should identify when it was last updated.",
    ],
  },
  {
    title: "8. Limitation of Reliance",
    paragraphs: [
      "CareerAI is a decision-support and exploration tool. You remain responsible for evaluating recommendations and making your own education and career decisions.",
      "To the extent permitted by applicable law, the platform is provided without a guarantee that its information will be error-free, complete or suitable for every user's circumstances.",
      "Nothing in these Terms excludes rights or protections that cannot legally be excluded under applicable law.",
    ],
  },
  {
    title: "9. Suspension and Termination",
    paragraphs: [
      "Access may be restricted or suspended where necessary to protect the platform, its users or its services, or where use appears to violate these Terms or applicable law.",
      "The detailed account closure, data export and deletion procedures should be confirmed and published by the platform operator before launch.",
    ],
  },
  {
    title: "10. Governing Law",
    paragraphs: [
      "The governing law, dispute-resolution process and appropriate jurisdiction must be specified by the platform operator after confirming the operating entity and applicable legal requirements.",
    ],
  },
];

export default function TermsAndConditionsPage() {
  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-background px-6 py-16 text-foreground transition-colors duration-300">
        <article className="mx-auto max-w-4xl rounded-3xl border border-border bg-card p-7 shadow-sm transition-colors duration-300 md:p-12">
          <div className="border-b border-border pb-8">
            <span className="font-sans text-sm font-bold uppercase tracking-widest text-violet-600 dark:text-violet-400">
              Legal
            </span>

            <h1 className="mt-4 font-heading text-4xl font-extrabold text-card-foreground md:text-5xl">
              Terms & Conditions
            </h1>

            <p className="mt-5 font-sans leading-relaxed text-muted-foreground">
              Please read these terms before using CareerAI.
            </p>

            <p className="mt-3 font-sans text-sm text-muted-foreground">
              Draft for review · Last updated: December 7, 2026
            </p>
          </div>

          <div className="mt-8 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5 font-sans text-sm leading-relaxed text-foreground">
            <strong className="font-bold">Publication note:</strong> This is a
            working terms draft, not a final legal agreement. The operating
            entity, governing law, jurisdiction, liability provisions and
            consumer rights should be reviewed and completed by a qualified
            legal professional before public launch.
          </div>

          <div className="mt-10 space-y-10">
            {sections.map((section) => (
              <section
                key={section.title}
                className="border-b border-border pb-8 last:border-0 last:pb-0"
              >
                <h2 className="font-heading text-xl font-bold text-card-foreground md:text-2xl">
                  {section.title}
                </h2>

                <div className="mt-4 space-y-3">
                  {section.paragraphs.map((paragraph) => (
                    <p
                      key={paragraph}
                      className="font-sans leading-7 text-muted-foreground"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </article>
      </main>

      <Footer />
    </>
  );
}