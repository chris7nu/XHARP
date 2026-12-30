
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../utils/supabase/client";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const supabase = createClient();

      const { error: loginError } =
        await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password,
        });

      if (loginError) {
        setError("Incorrect email address or password.");
        return;
      }

      const { data: { user }, error: userError } =
        await supabase.auth.getUser();

      if (userError || !user) {
        setError("Unable to verify your account. Please try again.");
        return;
      }

      const { data: isAdmin, error: adminError } =
        await supabase.rpc("is_xharp_admin");
       alert(
       "User ID: " + user.id +
       "\nAdmin status: " + String(isAdmin) +
       "\nAdmin error: " + (adminError?.message || "None")
      );

      if (adminError) {
        setError("Unable to verify account access. Please try again.");
        return;
      }

      router.replace(isAdmin === true ? "/admin" : "/dashboard");
      router.refresh();

    } catch {
      setError("Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={styles.page}>
      <div style={styles.glowOne} />
      <div style={styles.glowTwo} />

      <form onSubmit={handleLogin} style={styles.card}>
        <div style={styles.logoBox}>
          <div style={styles.logo}>X</div>
        </div>

        <h1 style={styles.brand}>XHARP</h1>
        <p style={styles.tagline}>YOUR FINANCIAL JOURNEY STARTS HERE</p>

        <div style={styles.divider} />

        <h2 style={styles.heading}>Welcome Back</h2>

        <p style={styles.description}>
          Login to access your XHARP account.
        </p>

        <label style={styles.label}>Email address</label>

        <input
          required
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="Enter your email address"
          style={styles.input}
        />

        <label style={styles.label}>Password</label>

        <input
          required
          type={showPassword ? "text" : "password"}
          value={password}
          onChange={e => setPassword(e.target.value)}
          placeholder="Enter your password"
          style={styles.input}
        />

        <div style={styles.showPassword}>
          <label style={styles.showLabel}>
            <input
              type="checkbox"
              checked={showPassword}
              onChange={e => setShowPassword(e.target.checked)}
            />
            Show password
          </label>
        </div>

        {error && (
          <div style={styles.error}>
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          style={{
            ...styles.button,
            opacity: loading ? 0.65 : 1,
          }}
        >
          {loading ? "VERIFYING ACCOUNT..." : "LOGIN TO XHARP"}
        </button>

        <p style={styles.registerText}>
          Don't have an account?{" "}
          <a href="/register" style={styles.registerLink}>
            Register here
          </a>
        </p>

        <p style={styles.footer}>
          XHARP • INDEPENDENT INVESTMENT PLATFORM
        </p>
      </form>
    </main>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  page: {
    minHeight: "100vh",
    background:
      "radial-gradient(circle at 50% 10%, #263421 0%, #11150f 42%, #080907 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "25px 16px",
    position: "relative",
    overflow: "hidden",
    fontFamily: "Arial, sans-serif",
  },
  glowOne: {
    position: "absolute",
    width: 280,
    height: 280,
    borderRadius: "50%",
    background: "rgba(34,197,94,0.10)",
    filter: "blur(90px)",
    top: -80,
    left: -100,
    pointerEvents: "none",
  },
  glowTwo: {
    position: "absolute",
    width: 300,
    height: 300,
    borderRadius: "50%",
    background: "rgba(197,151,65,0.10)",
    filter: "blur(100px)",
    bottom: -100,
    right: -100,
    pointerEvents: "none",
  },
  card: {
    width: "100%",
    maxWidth: 440,
    padding: "35px 25px",
    borderRadius: 24,
    background:
      "linear-gradient(145deg, #20251d 0%, #111510 55%, #191b15 100%)",
    border: "1px solid rgba(207,168,91,0.35)",
    boxShadow:
      "0 25px 70px rgba(0,0,0,0.75), inset 0 1px 1px rgba(255,255,255,0.08)",
    position: "relative",
    zIndex: 1,
  },
  logoBox: {
    display: "flex",
    justifyContent: "center",
    marginBottom: 12,
  },
  logo: {
    width: 62,
    height: 62,
    borderRadius: 18,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "linear-gradient(145deg, #e6c477, #916523)",
    color: "#17140d",
    fontSize: 38,
    fontWeight: 900,
    boxShadow:
      "0 8px 0 #594019, 0 15px 25px rgba(0,0,0,0.6), inset 0 2px 5px rgba(255,255,255,0.5)",
  },
  brand: {
    textAlign: "center",
    color: "#e6c477",
    fontSize: 30,
    fontWeight: 900,
    letterSpacing: 5,
    margin: "12px 0 5px",
    textShadow: "0 3px 15px rgba(197,151,65,0.25)",
  },
  tagline: {
    textAlign: "center",
    color: "#8e9b82",
    fontSize: 9,
    letterSpacing: 2,
    margin: 0,
  },
  divider: {
    height: 1,
    background:
      "linear-gradient(90deg, transparent, #b58a3a, transparent)",
    margin: "25px 0",
  },
  heading: {
    color: "#f3e8cf",
    fontSize: 24,
    margin: "0 0 7px",
    fontWeight: 800,
  },
  description: {
    color: "#9ca694",
    fontSize: 13,
    margin: "0 0 25px",
  },
  label: {
    display: "block",
    color: "#d9c99f",
    fontSize: 12,
    fontWeight: 700,
    marginBottom: 7,
  },
  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "14px 13px",
    background: "#0b100c",
    border: "1px solid #394638",
    borderRadius: 10,
    color: "#ffffff",
    fontSize: 14,
    outline: "none",
    marginBottom: 19,
  },
  showPassword: {
    marginTop: -8,
    marginBottom: 20,
  },
  showLabel: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    color: "#9ca694",
    fontSize: 12,
    cursor: "pointer",
  },
  error: {
    background: "rgba(220,38,38,0.12)",
    border: "1px solid rgba(248,113,113,0.4)",
    color: "#fca5a5",
    padding: 12,
    borderRadius: 9,
    fontSize: 13,
    marginBottom: 15,
  },
  button: {
    width: "100%",
    padding: 16,
    marginTop: 5,
    border: "none",
    borderRadius: 11,
    background: "linear-gradient(145deg, #e5c477, #a9792d)",
    color: "#17140d",
    fontWeight: 900,
    fontSize: 13,
    letterSpacing: 1,
    cursor: "pointer",
    boxShadow:
      "0 6px 0 #61451d, 0 12px 22px rgba(0,0,0,0.45), inset 0 1px 2px rgba(255,255,255,0.5)",
  },
  registerText: {
    textAlign: "center",
    color: "#929d8d",
    fontSize: 13,
    marginTop: 25,
  },
  registerLink: {
    color: "#e6c477",
    fontWeight: 800,
    textDecoration: "none",
  },
  footer: {
    textAlign: "center",
    color: "#626e5c",
    fontSize: 9,
    letterSpacing: 1.5,
    marginTop: 28,
  },
};
