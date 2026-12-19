import { useContext } from "react";
import { AuthContext } from "../../context/AuthContext";
import { Navigate, Outlet } from "react-router-dom";

const ProtectedRoutes = () => {
  const auth = useContext(AuthContext);
  if (!auth) return null;

  const { isLoading, isAuthenticated } = auth;

  if (isLoading) return null;

  return isAuthenticated ? <Outlet /> : <Navigate to="/signin" replace />;
};

export default ProtectedRoutes;
