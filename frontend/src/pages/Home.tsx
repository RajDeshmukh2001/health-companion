import {
  ArrowRight,
  CheckCircle2,
  FileText,
  FileUp,
  LayoutDashboard,
  Menu,
  Pill,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";

import LogoImage from "@/assets/App_Logo.png";
import Logo from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const navigation = [
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#workflow" },
];

const features = [
  {
    title: "PDF Record Indexing",
    description: "A planned way to keep reports and visit summaries organized in one place.",
    icon: FileUp,
  },
  {
    title: "Cited AI Assistant",
    description: "Designed to explain information with relevant sources and clear limitations.",
    icon: Sparkles,
  },
  {
    title: "Medication Tracking",
    description: "A place to maintain a medication list for conversations with your care team.",
    icon: Pill,
  },
  {
    title: "Interaction Checker",
    description: "Planned screening for potential concerns using validated medical sources.",
    icon: ShieldAlert,
  },
];

const Home = () => {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      <header className="sticky top-0 z-20 border-b border-border bg-card">
        <div className="page-container flex h-16 items-center justify-between gap-3">
          <Logo />
          <nav className="hidden items-center gap-6 md:flex" aria-label="Main navigation">
            {navigation.map(({ label, href }) => (
              <a
                key={href}
                href={href}
                className="text-label-lg text-muted-foreground hover:text-foreground"
              >
                {label}
              </a>
            ))}
          </nav>
          <div className="hidden items-center gap-2 sm:flex">
            <Button asChild variant="ghost" className="h-9 px-3">
              <Link to="/login">Sign in</Link>
            </Button>
            <Button asChild className="h-9 gap-2 px-4">
              <Link to="/register">
                Get started <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
          <Button
            variant="ghost"
            size="icon-lg"
            className="md:hidden"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-controls="mobile-navigation"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </Button>
        </div>
        {menuOpen && (
          <nav
            id="mobile-navigation"
            aria-label="Mobile navigation"
            className="border-t border-border bg-card md:hidden"
          >
            <div className="page-container flex flex-col gap-1 py-3">
              {navigation.map(({ label, href }) => (
                <a
                  key={href}
                  href={href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  {label}
                </a>
              ))}
              <div className="flex gap-2 border-t border-border pt-3 sm:hidden">
                <Button asChild variant="outline" className="flex-1">
                  <Link to="/login" onClick={() => setMenuOpen(false)}>
                    Sign in
                  </Link>
                </Button>
                <Button asChild className="flex-1">
                  <Link to="/register" onClick={() => setMenuOpen(false)}>
                    Get started
                  </Link>
                </Button>
              </div>
            </div>
          </nav>
        )}
      </header>

      <main className="flex-1">
        <section
          className="page-container grid items-center gap-8 py-16 md:py-20 lg:grid-cols-2"
          aria-labelledby="hero-heading"
        >
          <div className="flex min-w-0 flex-col gap-6">
            <div className="inline-flex max-w-full items-center gap-2 self-start rounded-full border border-border bg-accent px-3 py-1 text-label-md text-accent-foreground">
              <ShieldCheck className="size-3.5 shrink-0" aria-hidden="true" />
              <span>Personal health workspace · Evidence-informed guidance</span>
            </div>
            <h1
              id="hero-heading"
              className="max-w-xl text-display-mobile text-balance lg:text-display"
            >
              Understand your health records, medications, and care in one calm place.
            </h1>
            <p className="max-w-prose text-body-lg text-pretty text-muted-foreground">
              Health Companion is an educational workspace being built to help you organize health
              information and prepare clearer questions for your care team.
            </p>
            <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap">
              <Button asChild size="lg" className="h-12 gap-2 px-5">
                <Link to="/register">
                  Get started free <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="h-12 gap-2 bg-card px-5">
                <Link to="/dashboard">
                  <LayoutDashboard aria-hidden="true" /> Open your workspace
                </Link>
              </Button>
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-2 pt-2 text-body-sm text-muted-foreground">
              {["Record organization", "Medication overview", "Source-aware answers"].map(
                (item) => (
                  <span key={item} className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="size-4 text-primary" aria-hidden="true" /> {item}
                  </span>
                ),
              )}
            </div>
          </div>

          <Card
            id="workflow"
            className="min-w-0 scroll-mt-20 gap-4 rounded-xl border-border bg-card p-4 shadow-sm sm:p-6"
          >
            <CardContent className="flex min-w-0 flex-col gap-4 p-0">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                <div className="flex items-center gap-2 text-title-md font-semibold">
                  <span className="flex size-7 items-center justify-center rounded bg-accent text-accent-foreground">
                    <Sparkles className="size-4" aria-hidden="true" />
                  </span>
                  AI Health Assistant
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-success-muted px-2.5 py-0.5 text-success-muted-foreground">
                  <span className="h-1.5 w-1.5 rounded-full bg-success" aria-hidden="true"></span>
                  <span className="font-label text-label-md" data-design-text-token="label-md">
                    3 records linked
                  </span>
                </span>
              </div>
              <div className="rounded-lg bg-surface-low p-4">
                <p className="mb-1 text-label-md text-muted-foreground">You asked</p>
                <p className="text-body-md">
                  How did my fasting glucose and LDL cholesterol compare in my November lab panel?
                </p>
              </div>
              <div className="flex flex-col gap-2 rounded-lg border border-border p-4">
                <p
                  className="font-body text-on-surface-variant text-body-md"
                  data-design-text-token="body-md"
                >
                  Your November 28 Comprehensive Metabolic Panel shows fasting glucose at{" "}
                  <span className="text-mono-sm text-on-surface rounded bg-surface-low px-1.5 py-0.5 font-mono tabular-nums">
                    91 mg/dL
                  </span>
                  , within the standard 70–99 mg/dL range. Your LDL-C measured{" "}
                  <span className="text-mono-sm text-on-surface rounded bg-surface-low px-1.5 py-0.5 font-mono tabular-nums">
                    104 mg/dL
                  </span>
                  , down 14 mg/dL since August.
                </p>
                <span className="inline-flex max-w-full items-center gap-1.5 self-start rounded bg-accent px-2.5 py-1 text-xs font-medium text-accent-foreground">
                  <FileText className="size-3.5 shrink-0" aria-hidden="true" />{" "}
                  Comprehensive_Metabolic_Panel_Nov2026.pdf • p. 2
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="rounded-lg border border-border bg-surface-low p-3 sm:p-4">
                  <p className="text-label-md text-muted-foreground">Active medications</p>
                  <p className="mt-1 text-title-lg">4 current</p>
                </div>
                <div className="rounded-lg border border-border bg-surface-low p-3 sm:p-4">
                  <p className="text-label-md text-muted-foreground">Interaction check</p>
                  <p className="mt-1 text-title-lg text-primary">0 major</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        <section
          id="features"
          className="scroll-mt-16 border-y border-border bg-card py-16"
          aria-labelledby="features-heading"
        >
          <div className="page-container flex flex-col gap-8">
            <div className="flex max-w-2xl flex-col gap-2">
              <h2 id="features-heading" className="text-headline-lg">
                Built for clarity across every part of your care
              </h2>
              <p className="text-body-lg text-muted-foreground">
                Explore the capabilities planned for a structured, searchable health workspace.
              </p>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 lg:gap-6">
              {features.map(({ title, description, icon: Icon }) => (
                <Card
                  key={title}
                  className="gap-2 rounded-xl border-border bg-background p-6 shadow-none"
                >
                  <CardContent className="flex flex-col gap-2 p-0">
                    <span className="mb-1 flex size-10 items-center justify-center rounded bg-accent text-accent-foreground">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <h3 className="text-title-md font-semibold">{title}</h3>
                    <p className="text-body-md text-muted-foreground">{description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="page-container scroll-mt-20 py-16" aria-labelledby="trust-heading">
          <div className="flex flex-col items-start justify-between gap-6 rounded-xl bg-primary p-8 text-primary-foreground md:flex-row md:items-center md:p-12">
            <div className="flex max-w-xl flex-col gap-2">
              <h2 id="trust-heading" className="text-headline-lg">
                Ready to organize your personal health history?
              </h2>
              <p className="text-body-lg text-primary-foreground/90">
                Create a workspace for educational support. Health Companion does not replace advice
                from a qualified healthcare professional.
              </p>
            </div>
            <Button
              asChild
              size="lg"
              className="h-12 shrink-0 gap-2 bg-card px-5 text-primary hover:bg-surface-low"
            >
              <Link to="/register">
                Create free account <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-card py-6">
        <div className="page-container flex flex-col gap-4 text-body-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2">
            <img src={LogoImage} alt="" className="size-4 rounded object-contain" /> Health
            Companion — Informational support only, not a substitute for medical advice.
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span>© {new Date().getFullYear()} Health Companion</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
