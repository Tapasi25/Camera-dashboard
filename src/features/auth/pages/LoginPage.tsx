// features/auth/pages/LoginPage.tsx

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  IconCamera,
  IconMail,
  IconLock,
  IconEye,
  IconEyeOff,
} from "@tabler/icons-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

// ✅ FIX: import from auth.ts instead of api.ts
import { loginUser } from "@/api/auth";
import { getToken } from "@/api/api";

const LoginPage = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // ✅ Already logged in → redirect
  useEffect(() => {
    if (getToken()) {
      navigate("/dashboard", { replace: true });
    }
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Please fill in all fields.");
      return;
    }

    setLoading(true);

    try {
      // ✅ FIX: use loginUser
      await loginUser(email, password);

      // token already saved inside auth.ts
      navigate("/dashboard");

    } catch (err: any) {
      setError(err.message || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#F4F6FB]">
      <div className="w-full max-w-sm">

        <div className="bg-white rounded-2xl shadow-lg px-8 py-10">

          {/* Logo */}
          <div className="flex flex-col items-center gap-3 mb-8">
            <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-[#465FFF] to-[#073D93] flex items-center justify-center shadow-md">
              <IconCamera className="text-white" size={30} stroke={1.5} />
            </div>
            <div className="text-center">
              <h1 className="text-2xl font-bold text-[#161950]">
                Camera Dashboard
              </h1>
              <p className="text-sm text-gray-400 mt-0.5">
                Sign in to your account
              </p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">

            {/* Email */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-[#161950]">Email</label>
              <div className="relative">
                <IconMail className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <Input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>

            {/* Password */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-[#161950]">Password</label>
              <div className="relative">
                <IconLock className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-8 pr-9"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400"
                >
                  {showPassword ? <IconEyeOff size={16} /> : <IconEye size={16} />}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <p className="text-xs text-red-500">{error}</p>
            )}

            {/* Submit */}
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-[#465FFF] to-[#073D93] text-white"
            >
              {loading ? "Signing in…" : "Sign In"}
            </Button>

          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;