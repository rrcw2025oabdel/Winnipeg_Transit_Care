import { Navigate, Outlet } from "react-router-dom";
import { useOptionalAppSession } from "../../hooks/useAppSession";

export default function AdminRoute() {
  const session = useOptionalAppSession();

  if (!session || !session.isAdmin) {
    return <Navigate to="/routes" replace />;
  }

  return <Outlet />;
}