import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getBackendHealth } from "@/services/health-service";

type BackendStatus = "idle" | "loading" | "healthy" | "error";

const Home = () => {
  const [status, setStatus] = useState<BackendStatus>("idle");

  async function checkBackend() {
    setStatus("loading");

    try {
      await getBackendHealth();
      setStatus("healthy");
    } catch {
      setStatus("error");
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Health Companion</CardTitle>
          <CardDescription>Your AI-powered personal health information assistant.</CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <Button className="w-full" onClick={checkBackend} disabled={status === "loading"}>
            {status === "loading" ? "Checking..." : "Check Backend"}
          </Button>

          <div role="status" aria-live="polite">
            {status === "healthy" && (
              <p className="text-sm text-green-600">Backend is running successfully.</p>
            )}

            {status === "error" && (
              <p className="text-sm text-red-600">Unable to connect to the backend.</p>
            )}
          </div>
        </CardContent>
      </Card>
    </main>
  );
};

export default Home;
