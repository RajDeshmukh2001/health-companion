import PersonalHealthInformation from "@/components/health-profile/PersonalHealthInformation";
import Logout from "@/components/Logout";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";

const memberSince = new Intl.DateTimeFormat("en", { month: "short", year: "numeric" });

export default function MyAccount() {
  const { user } = useAuth();
  const { data, isPending, isError, isFetching, refetch } = useProfile();

  if (!user) return null;

  return (
    <main className="mx-auto page-content max-w-7xl flex-1 sm:space-y-8 lg:p-8">
      <h1 className="sr-only">My Account</h1>

      {isPending && <p role="status">Loading account...</p>}

      {isError && (
        <Alert variant="destructive">
          <AlertDescription className="flex flex-wrap items-center gap-3">
            Unable to load your account details.
            <Button variant="outline" disabled={isFetching} onClick={() => void refetch()}>
              Try again
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {data && (
        <Card className="flex-row items-center gap-4 rounded-md p-4 shadow-sm sm:p-6">
          <span
            aria-hidden="true"
            className="flex size-16 shrink-0 items-center justify-center rounded-full border bg-sidebar-accent text-headline-md text-sidebar-accent-foreground"
          >
            {data.full_name
              .trim()
              .split(/\s+/)
              .slice(0, 2)
              .map((part) => part.charAt(0))
              .join("")
              .toUpperCase()}
          </span>

          <div className="min-w-0 wrap-anywhere">
            <h2 className="section-title">{data.full_name}</h2>
            <p className="text-body-md text-muted-foreground">
              {data.email}
              <span className="hidden sm:inline"> • </span>
              <span className="block sm:inline">
                Member since{" "}
                <time dateTime={data.created_at}>
                  {memberSince.format(new Date(data.created_at))}
                </time>
              </span>
            </p>
          </div>
        </Card>
      )}

      <PersonalHealthInformation key={user.id} userId={user.id} />

      <Card className="items-start justify-between gap-4 rounded-md p-4 shadow-sm sm:flex-row sm:items-center sm:p-6">
        <div className="space-y-1">
          <h2 className="text-title-lg">Session</h2>
          <p className="text-sm text-muted-foreground">
            Sign out of your Health Companion session on this browser.
          </p>
        </div>
        <Logout />
      </Card>
    </main>
  );
}
