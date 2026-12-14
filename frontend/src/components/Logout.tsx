import { useState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { logout } from "@/services/auth-service";

import { Button } from "./ui/button";

const Logout = () => {
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  async function handleLogout() {
    setIsLoggingOut(true);
    setLogoutError("");

    try {
      await logout();
    } catch (error) {
      setLogoutError(error instanceof Error ? error.message : "An unknown error occurred.");
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <>
      <Button variant="destructive" onClick={handleLogout} disabled={isLoggingOut}>
        {isLoggingOut ? "Logging out..." : "Logout"}
      </Button>

      {logoutError && (
        <Alert variant="destructive">
          <AlertDescription>{logoutError}</AlertDescription>
        </Alert>
      )}
    </>
  );
};

export default Logout;
