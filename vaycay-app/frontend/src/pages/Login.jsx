import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/AuthContext";
import Logo from "../components/Logo";
import { ArrowLeft } from "lucide-react";
import { FcGoogle } from "react-icons/fc";
import { FaFacebookF } from "react-icons/fa";

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const u = await login(form.email, form.password);
      const dest =
        loc.state?.from ||
        (u.role === "system_admin"
          ? "/admin"
          : u.role === "hotel_admin"
            ? "/hotel-admin"
            : "/");
      nav(dest);
    } catch (err) {
      setError(err.response?.data?.detail || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid md:grid-cols-[5fr_8fr]">
      <div
        className="relative bg-cover bg-center hidden md:flex flex-col justify-center p-12 text-white"
        style={{
          backgroundImage:
            "linear-gradient(180deg,rgba(0,0,0,0.3),rgba(0,0,0,0.5)),url('https://images.unsplash.com/photo-1582719508461-905c673771fd?w=1200')",
        }}
      >
        <h1 className="font-display font-bold text-5xl">Welcome back</h1>
        <p className="font-display italic text-xl mt-3">
          Your next adventure awaits you.
        </p>
        <ul className="mt-10 space-y-2 text-white/90 text-sm">
          <li>✦ Hotels across 40+ countries</li>
          <li>✦ Instant booking confirmation</li>
          <li>✦ Free cancellation on most rooms</li>
          <li>✦ 24/7 customer support</li>
        </ul>
      </div>

      <div className="flex flex-col p-8 md:p-12 relative">
        <button
          onClick={() => nav("/")}
          className="flex items-center gap-1 text-navy/70 hover:text-navy text-sm w-max"
        >
          <ArrowLeft size={16} /> Back
        </button>
        <div className="absolute top-8 right-8">
          <Logo />
        </div>
        <div className="flex-1 flex items-center justify-center">
          <form onSubmit={submit} className="w-full max-w-md space-y-4">
            <h2 className="font-display font-bold text-3xl text-navy">
              Log in to Vaycay
            </h2>
            <p className="text-navy/70 text-sm">
              Good to have you back. Let's plan your next stay.
            </p>

            {error && (
              <div className="pill bg-red-100 text-red-700 w-full justify-start">
                {error}
              </div>
            )}

            <div>
              <label className="text-sm font-medium text-navy block mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                className="input"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div>
              <div className="flex justify-between items-baseline">
                <label className="text-sm font-medium text-navy">
                  Password
                </label>
                <span className="text-xs text-tan">Forgot Password?</span>
              </div>
              <input
                type="password"
                required
                className="input"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>
            <button disabled={loading} className="btn-primary w-full">
              {loading ? "Logging in..." : "Log In to My Account"}
            </button>

            <div className="text-center text-sm text-navy/60 pt-4">
              — Or log in with —
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                className="btn-outline flex items-center justify-center gap-2"
              >
                <FcGoogle size={20} />
                Google
              </button>

              <button
                type="button"
                className="btn-outline flex items-center justify-center gap-2"
              >
                <FaFacebookF size={18} />
                Facebook
              </button>
            </div>
            <p className="text-center text-sm text-navy/70 pt-2">
              Don't have an account?{" "}
              <Link to="/signup" className="text-tan font-medium">
                Sign Up →
              </Link>
            </p>
            <details className="bg-sand-light rounded-md p-3 text-xs text-navy/70 mt-4">
              <summary className="cursor-pointer font-medium">
                Demo accounts
              </summary>
              <ul className="mt-2 space-y-1 font-mono">
                <li>admin@vaycay.com / admin123</li>
                <li>mustafa@vaycay.com / hotel123</li>
                <li>john@email.com / guest123</li>
              </ul>
            </details>
          </form>
        </div>
      </div>
    </div>
  );
}
