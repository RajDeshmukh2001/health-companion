import { useState } from "react";

import { toast } from "@/lib/toast";
import { logout } from "@/services/auth-service";

import { Button } from "./ui/button";

const Logout = () => {
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    setIsLoggingOut(true);

    try {
      await logout();
      toast.add({ type: "success", title: "Logged out successfully." });
    } catch {
      toast.add({ type: "error", title: "Unable to log out. Please try again." });
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <>
      <Button variant="destructive" onClick={handleLogout} disabled={isLoggingOut}>
        {isLoggingOut ? "Logging out..." : "Logout"}
      </Button>
    </>
  );
};

export default Logout;
