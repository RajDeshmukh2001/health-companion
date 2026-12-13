import { Navigate, Outlet } from "react-router";

import { useAuth } from "@/hooks/useAuth";

const GuestRoute = () => {
  const { session, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div role="status" className="flex min-h-svh items-center justify-center">
        Loading session...
      </div>
    );
  }

  return session ? <Navigate to="/dashboard" replace /> : <Outlet />;
};

export default GuestRoute;
