 
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../utils/supabase/client";

export default function RegisterPage() {
  const router = useRouter();

  const [referralCode, setReferralCode] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setReferralCode(params.get("ref") || "");
  }, []);

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!fullName.trim()) {
      setError("Please enter your full name.");
      return;
    }

    let cleanPhone = phone.replace(/[\s()-]/g, "");

    if (/^0\d{9}$/.test(cleanPhone)) {
      cleanPhone = "+233" + cleanPhone.substring(1);
    } else if (/^233\d{9}$/.test(cleanPhone)) {
      cleanPhone = "+" + cleanPhone;
    }

    if (!/^\+[1-9]\d{7,14}$/.test(cleanPhone)) {
      setError("Enter a valid phone number, e.g. 0241234567.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();

      const { data, error } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
            phone: cleanPhone,
            referral_code: referralCode.trim().toUpperCase(),
          },
        },
      });

      if (error) {
        setError(error.message);
        return;
      }

      if (!data.session) {
        setError(
          "Your account was created, but no login session was returned. Please try logging in."
        );
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={styles.page}>
      <div style={styles.glowOne} />
      <div style={styles.glowTwo} />

      <form onSubmit={handleRegister} style={styles.card}>
        <div style={styles.logoBox}>
          <div style={styles.logo}>X</div>
        </div>

        <h1 style={styles.brand}>XHARP</h1>
        <p style={styles.tagline}>YOUR FINANCIAL JOURNEY STARTS HERE</p>

        <div style={styles.divider} />

        <h2 style={styles.heading}>Create Account</h2>
        <p style={styles.description}>
          Register to access your XHARP investment account.
        </p>

        <label style={styles.label}>Full name</label>
        <input
          required
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Enter your full name"
          style={styles.input}
        />

        <label style={styles.label}>Phone number</label>
        <input
          required
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="0241234567"
          style={styles.input}
        />

        <label style={styles.label}>Email address</label>
        <input
          required
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email address"
          style={styles.input}
        />

        <label style={styles.label}>Password</label>
        <input
          required
          type="password"
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="At least 8 characters"
          style={styles.input}
        />

        <label style={styles.label}>Confirm password</label>
        <input
          required
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Enter password again"
          style={styles.input}
        />

        {referralCode && (
          <div style={styles.referralBox}>
            Referral code applied:{" "}
            <strong>{referralCode.toUpperCase()}</strong>
          </div>
        )}

        {error && <div style={styles.error}>{error}</div>}

        <button
          type="submit"
          disabled={loading}
          style={{
            ...styles.button,
            opacity: loading ? 0.65 : 1,
          }}
        >
          {loading ? "CREATING ACCOUNT..." : "CREATE XHARP ACCOUNT"}
        </button>

        <p style={styles.loginText}>
          Already registered?{" "}
          <a href="/login" style={styles.loginLink}>
            Login here
          </a>
        </p>

        <p style={styles.footer}>XHARP • INDEPENDENT INVESTMENT PLATFORM</p>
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
    padding: "35px 16px",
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
    maxWidth: 460,
    padding: "32px 25px",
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
    textShadow: "0 1px 1px rgba(255,255,255,0.4)",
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
    background: "linear-gradient(90deg, transparent, #b58a3a, transparent)",
    margin: "25px 0",
  },
  heading: {
    color: "#f3e8cf",
    fontSize: 23,
    margin: "0 0 7px",
    fontWeight: 800,
  },
  description: {
    color: "#9ca694",
    fontSize: 13,
    margin: "0 0 24px",
    lineHeight: 1.6,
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
    marginBottom: 18,
  },
  referralBox: {
    background: "rgba(34,197,94,0.10)",
    border: "1px solid rgba(34,197,94,0.35)",
    color: "#a7e3ad",
    padding: 12,
    borderRadius: 9,
    fontSize: 12,
    marginBottom: 15,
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
  loginText: {
    textAlign: "center",
    color: "#929d8d",
    fontSize: 13,
    marginTop: 25,
  },
  loginLink: {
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
