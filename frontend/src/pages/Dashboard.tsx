import Logout from "@/components/Logout";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useProfile } from "@/hooks/useProfile";

const Dashboard = () => {
  const { data, isPending, isError, isFetching, refetch } = useProfile();

  return (
    <main className="container mx-auto space-y-4 p-6">
      <h1 className="text-3xl font-semibold">Dashboard</h1>

      {isPending && (
        <p role="status" className="text-muted-foreground">
          Loading profile...
        </p>
      )}

      {isError && (
        <Alert variant="destructive">
          <AlertDescription className="space-y-3">
            <p>Unable to load your profile.</p>

            <Button variant="outline" disabled={isFetching} onClick={() => void refetch()}>
              Try again
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {!isError && data && (
        <Card className="max-w-lg">
          <CardHeader>
            <CardTitle>Welcome, {data.full_name}</CardTitle>
            <CardDescription>Your Health Companion account</CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Full name</p>
              <p className="font-medium">{data.full_name}</p>
            </div>

            <div>
              <p className="text-sm text-muted-foreground">Email</p>
              <p className="font-medium">{data.email}</p>
            </div>

            <div>
              <p className="text-sm text-muted-foreground">Member since</p>
              <p className="font-medium">{new Date(data.created_at).toLocaleDateString()}</p>
            </div>
          </CardContent>

          <CardFooter>
            <Logout />
          </CardFooter>
        </Card>
      )}
    </main>
  );
};

export default Dashboard;
