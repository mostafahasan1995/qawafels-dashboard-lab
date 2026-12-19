import Loading from "@/components/common/Loading";
import { AuthContext } from "@/context/AuthContext";
import { request } from "@/CubeFetcher";
import { useQuery } from "@tanstack/react-query";
import { useContext } from "react";
import { Navigate, useNavigate } from "react-router-dom";

const Signout = () => {
  const auth = useContext(AuthContext);
  const navigate = useNavigate();
  const { isLoading } = useQuery({
    queryKey: ["signout"],
    queryFn: async () => {
      const data = await request("/admin/auth/logout", {
        method: "POST",
      });
      auth?.logout();
      navigate("/signin");
      return data;
    },
  });
  if (isLoading) return <Loading />;
  return <Navigate to="/signin" />;
};

export default Signout;
