import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { setToken } from "../lib/auth";

export const AuthCallback = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const token = params.get("token");
    if (token) setToken(token);
    navigate("/", { replace: true });
  }, [navigate, params]);

  return <div className="grid min-h-screen place-items-center text-sm text-foreground/70">Signing you in...</div>;
};
