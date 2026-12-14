import {
  Activity,
  FileText,
  HeartPulse,
  Pill,
  PlusCircle,
  ShieldAlert,
  Sparkles,
} from "lucide-react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useProfile } from "@/hooks/useProfile";

const healthSummaries = [
  { title: "Active medications", icon: Pill },
  { title: "Medical records", icon: FileText },
  { title: "Tracked conditions", icon: Activity },
  { title: "Latest blood pressure", icon: HeartPulse },
];

const quickActions = [
  {
    title: "Ask AI Health Assistant",
    description: "Ask about lab trends or prepare questions for your clinician.",
    icon: Sparkles,
  },
  {
    title: "Check medication interactions",
    description: "Screen a new OTC or prescription drug against your active list.",
    icon: ShieldAlert,
  },
  {
    title: "Log a new medication",
    description: "Keep dosages, schedules, and prescriber details accurate.",
    icon: PlusCircle,
  },
];

const Dashboard = () => {
  const { data, isPending, isError, isFetching, refetch } = useProfile();

  return (
    <main className="mx-auto page-content max-w-[1280px] flex-1 sm:space-y-8 lg:p-8">
      <section className="page-header" aria-labelledby="welcome-heading">
        <div className="space-y-1">
          <h1 id="welcome-heading" className="text-headline-md">
            {data ? `Welcome, ${data.full_name}` : "Welcome to Health Companion"}
          </h1>
          <p className="page-description">
            Your account is ready. Health data features are still being developed.
          </p>
        </div>
      </section>

      {isPending && (
        <p role="status" className="text-muted-foreground">
          Loading profile...
        </p>
      )}
      {isError && (
        <Alert variant="destructive">
          <AlertDescription className="flex flex-wrap items-center gap-3">
            <span>Unable to load your profile.</span>
            <Button variant="outline" disabled={isFetching} onClick={() => void refetch()}>
              Try again
            </Button>
          </AlertDescription>
        </Alert>
      )}

      <section
        aria-label="Health summary"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6"
      >
        {healthSummaries.map(({ title, icon: Icon }) => (
          <Card key={title} className="justify-between gap-3 border-border bg-card p-6 shadow-sm">
            <CardContent className="space-y-4 p-0">
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-title-md text-muted-foreground">{title}</h2>
                <span className="flex size-8 shrink-0 items-center justify-center rounded bg-accent text-accent-foreground">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
              </div>
              <div>
                <p className="text-headline-lg">—</p>
                <p className="mt-1 text-body-sm text-muted-foreground">No data available yet</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-12">
        <section className="min-w-0 lg:col-span-7" aria-labelledby="records-heading">
          <Card className="gap-0 border-border bg-card py-0 shadow-sm">
            <CardHeader className="border-b border-border py-4">
              <h2 id="records-heading" className="text-title-lg font-semibold">
                Recent records
              </h2>
              <p className="text-body-sm text-muted-foreground">
                Latest uploaded PDFs and lab summaries
              </p>
            </CardHeader>
            <CardContent className="flex min-h-48 flex-col items-center justify-center gap-2 px-6 py-8 text-center">
              <span className="flex size-10 items-center justify-center rounded bg-surface-low text-muted-foreground">
                <FileText className="size-5" aria-hidden="true" />
              </span>
              <p className="text-title-md font-semibold">No records yet</p>
              <p className="max-w-sm text-body-md text-muted-foreground">
                Medical record uploads are not available yet. Records will appear here when this
                feature is implemented.
              </p>
            </CardContent>
          </Card>
        </section>

        <section
          className="min-w-0 space-y-4 lg:col-span-5"
          aria-labelledby="quick-actions-heading"
        >
          <h2 id="quick-actions-heading" className="text-title-lg font-semibold">
            Quick actions
          </h2>
          <div className="space-y-2">
            {quickActions.map(({ title, description, icon: Icon }) => (
              <button
                key={title}
                type="button"
                disabled
                className="flex w-full items-start gap-4 rounded-lg border border-border bg-card p-4 text-left shadow-sm disabled:cursor-not-allowed"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded bg-accent text-accent-foreground">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span className="min-w-0 space-y-0.5">
                  <span className="block text-title-md font-semibold">{title}</span>
                  <span className="block text-body-sm text-muted-foreground">{description}</span>
                  <span className="block pt-1 text-label-md text-muted-foreground">
                    Coming soon
                  </span>
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
};

export default Dashboard;
