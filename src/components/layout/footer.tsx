
import Link from "next/link";
import Image from "next/image";
import { FaInstagram, FaLinkedin, FaGithub } from "react-icons/fa";

const currentYear = new Date().getFullYear();

const linkClass =
  "text-muted-foreground hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-200";

const headingClass =
  "font-heading font-bold text-xl text-foreground mb-6";

export default function Footer() {
  return (
    <footer className="bg-card border-t border-border text-card-foreground">
      <div className="max-w-7xl mx-auto px-6 md:px-8 py-16 grid sm:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-14">

        {/* LOGO + ABOUT */}
        <div>
          <Link href="/" aria-label="CareerAI Home">
            <Image
              src="/logo.png"
              alt="CareerAI Logo"
              width={180}
              height={60}
              className="object-contain"
            />
          </Link>

          <p className="text-muted-foreground mt-6 leading-relaxed">
            AI-powered career guidance for students. Discover your
            potential through personalized assessments and career
            exploration.
          </p>

          {/* SOCIAL LINKS — add verified CareerAI profile URLs before launch */}
          <div className="flex gap-5 mt-6 text-muted-foreground">
            <span title="Instagram profile coming soon">
              <FaInstagram size={21} />
            </span>
            <span title="LinkedIn profile coming soon">
              <FaLinkedin size={21} />
            </span>
            <span title="GitHub profile coming soon">
              <FaGithub size={21} />
            </span>
          </div>
        </div>

        {/* QUICK LINKS */}
        <div>
          <h4 className={headingClass}>Quick Links</h4>

          <ul className="space-y-4">
            <li>
              <Link href="/" className={linkClass}>Home</Link>
            </li>
            <li>
              <Link href="/explore" className={linkClass}>
                Explore Tests
              </Link>
            </li>
            <li>
              <Link href="/about" className={linkClass}>
                About Us
              </Link>
            </li>
          </ul>
        </div>

        {/* LEGAL */}
        <div>
          <h4 className={headingClass}>Legal & Support</h4>

          <ul className="space-y-4">
            <li>
              <Link href="/faqs" className={linkClass}>FAQs</Link>
            </li>
            <li>
              <Link href="/privacy-policy" className={linkClass}>
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms-and-conditions" className={linkClass}>
                Terms & Conditions
              </Link>
            </li>
          </ul>
        </div>

        {/* CONTACT */}
        <div>
          <h4 className={headingClass}>Contact Us</h4>

          <p className="mt-4 text-muted-foreground">
            Contact information coming soon.
          </p>

          <p className="mt-3 text-sm text-muted-foreground">
            Additional contact information will be published here.
          </p>
        </div>
      </div>

      {/* COPYRIGHT */}
      <div className="border-t border-border px-6 py-7 text-center">
        <p className="text-sm text-muted-foreground">
          © {currentYear} CareerAI. All Rights Reserved.
        </p>

        <div className="flex justify-center gap-2 mt-3">
          <span className="h-1.5 w-8 rounded-full bg-blue-500" />
          <span className="h-1.5 w-8 rounded-full bg-emerald-500" />
          <span className="h-1.5 w-8 rounded-full bg-violet-500" />
        </div>
      </div>
    </footer>
  );
}