import { LogOut } from "lucide-react";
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
      <Button
        variant="default"
        className="h-9 gap-2 bg-destructive text-white hover:bg-destructive/90"
        onClick={handleLogout}
        disabled={isLoggingOut}
      >
        <LogOut aria-hidden="true" />
        {isLoggingOut ? "Logging out..." : "Logout"}
      </Button>
    </>
  );
};

export default Logout;
