import { Navigate, Outlet } from "react-router";

import { useAuth } from "@/hooks/useAuth";

const ProtectedRoute = () => {
  const { session, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div role="status" className="flex min-h-svh items-center justify-center">
        Loading session...
      </div>
    );
  }

  return session ? <Outlet /> : <Navigate to="/login" replace />;
};

export default ProtectedRoute;
