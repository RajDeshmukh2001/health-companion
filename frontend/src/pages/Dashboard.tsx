import { useQuery } from "@tanstack/react-query";
import {
  Activity,
  FileImage,
  FileText,
  HeartPulse,
  Pill,
  PlusCircle,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { PROCESSING_STATUS_CONFIG } from "@/constants/medical-records-status";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { getDashboard } from "@/services/dashboard-service";
import { categories, getMedicalRecords } from "@/services/medical-record-service";
import { formatDate } from "@/utils/format-date";
import { formatFileSize } from "@/utils/format-file-size";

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
    to: "/medications",
  },
];

const Dashboard = () => {
  const { user } = useAuth();
  const { data, isPending, isError, isFetching, refetch } = useProfile();
  const dashboard = useQuery({
    queryKey: ["dashboard", user?.id],
    queryFn: ({ signal }) => getDashboard(signal),
    enabled: !!user,
  });
  const records = useQuery({
    queryKey: ["medical-records", user?.id, 1],
    queryFn: ({ signal }) => getMedicalRecords(1, signal),
    enabled: !!user,
    select: (page) => page.items.slice(0, 3),
  });

  const summary = dashboard.data;
  const hasPressure = summary && summary.systolic_bp !== null && summary.diastolic_bp !== null;
  const healthSummaries = summary && [
    {
      title: "Active medications",
      icon: Pill,
      value: summary.active_medications,
      detail: `${summary.paused_medications} paused`,
    },
    {
      title: "Medical records",
      icon: FileText,
      value: summary.total_records,
      detail: [
        `${summary.processed_records} processed`,
        summary.pending_records && `${summary.pending_records} pending`,
        summary.processing_records && `${summary.processing_records} processing`,
        summary.failed_records && `${summary.failed_records} failed`,
        summary.unsupported_records && `${summary.unsupported_records} unsupported`,
      ]
        .filter(Boolean)
        .join(", "),
    },
    {
      title: "Tracked conditions",
      icon: Activity,
      value: summary.total_conditions,
      detail: `${summary.total_allergies} documented ${summary.total_allergies === 1 ? "allergy" : "allergies"}`,
    },
    {
      title: "Latest blood pressure",
      icon: HeartPulse,
      value: hasPressure ? `${summary.systolic_bp}/${summary.diastolic_bp}` : "Not recorded",
      detail: hasPressure ? "mmHg" : "Add a reading in My Account",
    },
  ];

  return (
    <main className="mx-auto page-content max-w-7xl flex-1 sm:space-y-8 lg:p-8">
      <section className="page-header" aria-labelledby="welcome-heading">
        <div className="space-y-1">
          <h1 id="welcome-heading" className="section-title wrap-anywhere">
            {data ? `Welcome, ${data.full_name}` : "Welcome to Health Companion"}
          </h1>
          <p className="page-description">
            Your medications, records and health information at a glance.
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
        {dashboard.isPending && (
          <p role="status" className="col-span-full">
            Loading health summary...
          </p>
        )}
        {dashboard.isError && (
          <Alert variant="destructive" className="col-span-full">
            <AlertDescription className="flex flex-wrap items-center gap-3">
              Unable to load your health summary.
              <Button
                variant="outline"
                disabled={dashboard.isFetching}
                onClick={() => void dashboard.refetch()}
              >
                Try again
              </Button>
            </AlertDescription>
          </Alert>
        )}
        {healthSummaries?.map(({ title, icon: Icon, value, detail }) => (
          <Card
            key={title}
            className="justify-between gap-3 border-border bg-card p-6 shadow-sm lg:max-xl:p-3"
          >
            <CardContent className="space-y-4 p-0">
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-title-md wrap-anywhere text-muted-foreground">{title}</h2>
                <span className="flex size-8 shrink-0 items-center justify-center rounded bg-accent text-accent-foreground">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
              </div>
              <div>
                <p className="text-headline-lg wrap-anywhere tabular-nums lg:max-xl:text-headline-md">
                  {value}
                </p>
                <p className="mt-1 text-body-sm text-muted-foreground">{detail}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-12">
        <section className="min-w-0 lg:col-span-7" aria-labelledby="records-heading">
          <Card className="gap-0 border-border bg-card py-0 shadow-sm">
            <CardHeader className="flex flex-wrap items-center justify-between gap-2 border-b border-border py-4">
              <div>
                <h2 id="records-heading" className="text-title-lg font-semibold">
                  Recent records
                </h2>
                <p className="text-body-sm text-muted-foreground">Latest uploaded documents</p>
              </div>
              <Link to="/medical-records" className="text-label-lg text-primary hover:underline">
                View all
              </Link>
            </CardHeader>
            {records.isPending && (
              <p role="status" className="p-6">
                Loading recent records...
              </p>
            )}
            {records.isError && (
              <Alert variant="destructive">
                <AlertDescription className="flex flex-wrap items-center gap-3">
                  Unable to load recent records.
                  <Button
                    variant="outline"
                    disabled={records.isFetching}
                    onClick={() => void records.refetch()}
                  >
                    Try again
                  </Button>
                </AlertDescription>
              </Alert>
            )}
            {records.isSuccess && records.data.length === 0 && (
              <CardContent className="flex min-h-48 flex-col items-center justify-center gap-2 px-6 py-8 text-center">
                <span className="flex size-10 items-center justify-center rounded bg-surface-low text-muted-foreground">
                  <FileText className="size-5" aria-hidden="true" />
                </span>
                <p className="text-title-md font-semibold">No records yet</p>
                <p className="max-w-sm text-body-md text-muted-foreground">
                  Upload a document in Medical Records to see it here.
                </p>
              </CardContent>
            )}
            {records.data && records.data.length > 0 && (
              <ul className="divide-y divide-border">
                {records.data.map((record) => {
                  const status = PROCESSING_STATUS_CONFIG[record.processing_status];
                  const Icon = record.mime_type === "application/pdf" ? FileText : FileImage;
                  return (
                    <li
                      key={record.id}
                      className="flex flex-col items-start gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex max-w-full min-w-0 items-center gap-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded bg-surface-low text-muted-foreground">
                          <Icon className="size-4" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-title-md" title={record.file_name}>
                            {record.file_name}
                          </p>
                          <p className="text-body-sm text-muted-foreground tabular-nums">
                            {categories[record.category]} •{" "}
                            {formatDate.format(new Date(record.created_at))} •{" "}
                            {formatFileSize(record.file_size)}
                          </p>
                        </div>
                      </div>
                      <Badge variant="secondary" className={status.className}>
                        <span
                          className="mr-1.5 size-1.5 rounded-full bg-current"
                          aria-hidden="true"
                        />
                        {status.label}
                      </Badge>
                    </li>
                  );
                })}
              </ul>
            )}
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
            {quickActions.map(({ title, description, icon: Icon, to }) => {
              const className =
                "flex w-full items-start gap-4 rounded-lg border border-border bg-card p-4 text-left shadow-sm disabled:cursor-not-allowed";
              const content = (
                <>
                  <span className="flex size-10 shrink-0 items-center justify-center rounded bg-accent text-accent-foreground">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 space-y-0.5">
                    <span className="block text-title-md font-semibold">{title}</span>
                    <span className="block text-body-sm text-muted-foreground">{description}</span>
                    {!to && (
                      <span className="block pt-1 text-label-md text-muted-foreground">Soon</span>
                    )}
                  </span>
                </>
              );
              return to ? (
                <Link
                  key={title}
                  to={to}
                  className={`${className} hover:border-primary hover:bg-accent/25`}
                >
                  {content}
                </Link>
              ) : (
                <button key={title} type="button" disabled className={className}>
                  {content}
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
};

export default Dashboard;
