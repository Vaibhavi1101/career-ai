import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import { ShieldCheck, AlertTriangle } from "lucide-react";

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

      <main className="motion-smooth min-h-screen bg-background px-4 py-14 text-foreground transition-colors duration-500 sm:px-6 md:px-8 md:py-20">
        <div className="mx-auto max-w-5xl">
          <article className="overflow-hidden rounded-[28px] border border-border bg-card shadow-xl shadow-blue-950/5 transition-all duration-500 dark:shadow-black/20 md:rounded-[36px]">
            {/* HEADER */}
            <header className="relative isolate overflow-hidden border-b border-border bg-gradient-to-br from-blue-500/10 via-emerald-500/10 to-violet-500/15 px-6 py-12 sm:px-9 md:px-12 md:py-16">
              <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-violet-500/10 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-20 -left-16 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl" />
              <div className="pointer-events-none absolute right-1/3 top-0 h-48 w-48 rounded-full bg-blue-500/5 blur-3xl" />

              <div className="relative">
                <span className="inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-500/10 px-4 py-2 font-sans text-sm font-bold uppercase tracking-wider text-blue-700 transition-colors duration-300 dark:text-blue-300">
                  <ShieldCheck className="h-4 w-4" />
                  Legal · Terms
                </span>

                <h1 className="mt-7 font-heading text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl">
                  Terms & Conditions
                </h1>

                <p className="mt-5 max-w-3xl font-sans text-base leading-relaxed text-muted-foreground sm:text-lg">
                  Please read these terms before using CareerAI.
                </p>

                <p className="mt-5 font-sans text-sm text-muted-foreground">
                  Draft for review · Last updated: December 7, 2026
                </p>

                <div className="mt-8 flex gap-2">
                  <span className="h-1.5 w-10 rounded-full bg-blue-500" />
                  <span className="h-1.5 w-10 rounded-full bg-emerald-500" />
                  <span className="h-1.5 w-10 rounded-full bg-violet-500" />
                </div>
              </div>
            </header>

            <div className="p-5 sm:p-7 md:p-12">
              {/* PUBLICATION NOTICE */}
              <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5 transition-all duration-300 hover:border-amber-500/45 hover:shadow-md sm:p-6">
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300">
                    <AlertTriangle className="h-5 w-5" />
                  </div>

                  <div>
                    <h2 className="font-heading text-lg font-bold text-foreground">
                      Publication note
                    </h2>

                    <p className="mt-2 font-sans leading-relaxed text-muted-foreground">
                      This is a working terms draft, not a final legal
                      agreement. The operating entity, governing law,
                      jurisdiction, liability provisions and consumer rights
                      should be reviewed and completed by a qualified legal
                      professional before public launch.
                    </p>
                  </div>
                </div>
              </div>

              {/* TERMS SECTIONS */}
              <div className="mt-12 space-y-9 sm:space-y-10 md:space-y-12">
                {sections.map((section, index) => (
                  <section
                    key={section.title}
                    className="group border-b border-border pb-8 transition-colors duration-300 last:border-0 last:pb-0 sm:pb-9"
                  >
                    <div className="flex items-start gap-3 sm:gap-4">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-gradient-to-br from-blue-500/15 via-emerald-500/15 to-violet-500/15 font-heading text-sm font-extrabold text-foreground shadow-sm transition-all duration-500 group-hover:scale-105 group-hover:border-violet-500/30">
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      <div className="min-w-0 flex-1">
                        <h2 className="font-heading text-lg font-bold tracking-tight text-card-foreground transition-colors duration-300 group-hover:text-blue-600 dark:group-hover:text-blue-400 sm:text-xl md:text-2xl">
                          {section.title}
                        </h2>

                        <div className="mt-5 space-y-4 sm:mt-6">
                          {section.paragraphs.map((paragraph) => (
                            <p
                              key={paragraph}
                              className="font-sans text-sm leading-7 text-muted-foreground sm:text-base"
                            >
                              {paragraph}
                            </p>
                          ))}
                        </div>
                      </div>
                    </div>
                  </section>
                ))}
              </div>
            </div>
          </article>
        </div>
      </main>

      <Footer />
    </>
  );
}