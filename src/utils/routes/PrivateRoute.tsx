import { AuthContext } from "@/context/AuthContext";
import { ReactNode, useContext } from "react";
import { Navigate, useLocation } from "react-router-dom";

const PrivateRoute = ({
  children,
  name,
}: {
  name?: string;
  children: ReactNode;
}) => {
  const auth = useContext(AuthContext);
  const location = useLocation();
  console.log("🚀 ~ PrivateRoute ~ auth:", auth);

  if (!auth) return null;
  const { isLoading } = auth;

  if (isLoading) return null;

  const segments = location.pathname.split("/").filter(Boolean);

  // Any nested route (sub-page) should not be permission-gated.
  // Permissions are intended only for main/entry pages.
  if (segments.length >= 3) return <>{children}</>;

  if (
    location.pathname.startsWith("/group-auctions/") ||
    location.pathname === "/horse/group-auctions" ||
    location.pathname === "/camel/group-auctions"
  )
    return <>{children}</>;

  if (
    name === "dashboard" ||
    name == undefined ||
    auth.user?.role == "admin" ||
    auth.user?.permissions?.some((p) => p.key === (name || ""))
  )
    return <>{children}</>;
  else return <Navigate to="/404" />;
};
export default PrivateRoute;
