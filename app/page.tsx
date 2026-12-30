 
import Link from "next/link";

export default function Home() {
  return (
    <main
      style={{
        minHeight: "100vh",
        background:
          "radial-gradient(ellipse at 50% 0%, #17452e 0%, #101b15 35%, #080b09 75%)",
        color: "#f5f0df",
        display: "flex",
        flexDirection: "column",
        fontFamily: "Arial, sans-serif",
        overflow: "hidden",
      }}
    >
      <header
        style={{
          padding: "22px 7%",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: "1px solid rgba(212,175,85,0.2)",
          background: "rgba(5,10,7,0.55)",
          backdropFilter: "blur(14px)",
        }}
      >
        <div>
          <h1
            style={{
              margin: 0,
              fontSize: "30px",
              fontWeight: 900,
              letterSpacing: "5px",
              color: "#e2bd65",
              textShadow: "0 3px 12px rgba(218,174,75,0.35)",
            }}
          >
            XHARP
          </h1>
          <p
            style={{
              margin: "4px 0 0",
              fontSize: "9px",
              letterSpacing: "3px",
              color: "#9bb69f",
            }}
          >
            INVESTMENT PLATFORM
          </p>
        </div>

        <Link
          href="/login"
          style={{
            color: "#e7c878",
            textDecoration: "none",
            fontWeight: 700,
            border: "1px solid #a9853d",
            padding: "11px 20px",
            borderRadius: "10px",
            boxShadow: "0 4px 0 #503b18",
          }}
        >
          Login
        </Link>
      </header>

      <section
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "65px 20px",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            width: "280px",
            height: "280px",
            borderRadius: "50%",
            background: "rgba(28,143,77,0.13)",
            filter: "blur(65px)",
            top: "10%",
            left: "5%",
          }}
        />

        <div
          style={{
            position: "absolute",
            width: "250px",
            height: "250px",
            borderRadius: "50%",
            background: "rgba(202,157,65,0.10)",
            filter: "blur(65px)",
            bottom: "5%",
            right: "5%",
          }}
        />

        <div
          style={{
            position: "relative",
            background:
              "linear-gradient(145deg, rgba(34,48,38,0.98), rgba(12,19,14,0.99))",
            maxWidth: "720px",
            width: "100%",
            padding: "55px 28px",
            borderRadius: "26px",
            textAlign: "center",
            border: "1px solid rgba(213,177,94,0.35)",
            boxShadow:
              "0 25px 60px rgba(0,0,0,0.65), inset 0 1px 1px rgba(255,255,255,0.08), 0 0 35px rgba(34,135,73,0.10)",
          }}
        >
          <div
            style={{
              width: "76px",
              height: "76px",
              margin: "0 auto 25px",
              borderRadius: "22px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background:
                "linear-gradient(145deg, #f1d58a, #a77728 55%, #624415)",
              color: "#11170f",
              fontSize: "36px",
              fontWeight: 900,
              boxShadow:
                "0 9px 0 #493516, 0 17px 25px rgba(0,0,0,0.5), inset 0 2px 5px rgba(255,255,255,0.45)",
              textShadow: "0 1px 1px rgba(255,255,255,0.4)",
            }}
          >
            X
          </div>

          <p
            style={{
              color: "#d8b967",
              fontWeight: 800,
              fontSize: "12px",
              letterSpacing: "4px",
              marginBottom: "18px",
            }}
          >
            WELCOME TO XHARP
          </p>

          <h2
            style={{
              fontSize: "clamp(32px, 6vw, 51px)",
              color: "#f6f0df",
              lineHeight: 1.15,
              margin: "0 0 22px",
              fontWeight: 900,
              textShadow: "0 4px 15px rgba(0,0,0,0.5)",
            }}
          >
            A New Way to
            <span
              style={{
                display: "block",
                color: "#d8b45e",
                marginTop: "7px",
              }}
            >
              Manage Your Investments.
            </span>
          </h2>

          <p
            style={{
              color: "#b6c3b6",
              fontSize: "15px",
              lineHeight: 1.9,
              maxWidth: "490px",
              margin: "0 auto 35px",
            }}
          >
            Welcome to your XHARP account. Access your
            investment packages, monitor your activities,
            manage your wallet and follow your account
            transactions in one place.
          </p>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "19px",
              maxWidth: "330px",
              margin: "auto",
            }}
          >
            <Link
              href="/register"
              style={{
                display: "block",
                background:
                  "linear-gradient(145deg, #f0d58a, #c49a43 55%, #96702c)",
                color: "#17180f",
                padding: "17px",
                borderRadius: "13px",
                fontWeight: 900,
                textDecoration: "none",
                boxShadow:
                  "0 7px 0 #62491f, 0 13px 22px rgba(0,0,0,0.4), inset 0 2px 3px rgba(255,255,255,0.5)",
                letterSpacing: "0.5px",
              }}
            >
              CREATE ACCOUNT
            </Link>

            <Link
              href="/login"
              style={{
                display: "block",
                background:
                  "linear-gradient(145deg, #17633c, #0b3924)",
                color: "#eff8ed",
                padding: "17px",
                borderRadius: "13px",
                fontWeight: 900,
                textDecoration: "none",
                border: "1px solid #3c9561",
                boxShadow:
                  "0 7px 0 #062617, 0 13px 22px rgba(0,0,0,0.4), inset 0 2px 3px rgba(255,255,255,0.12)",
                letterSpacing: "0.5px",
              }}
            >
              LOGIN TO YOUR ACCOUNT
            </Link>
          </div>

          <p
            style={{
              marginTop: "35px",
              fontSize: "11px",
              color: "#829487",
              letterSpacing: "1px",
            }}
          >
            YOUR ACCOUNT. YOUR INVESTMENT JOURNEY.
          </p>
        </div>
      </section>

      <footer
        style={{
          padding: "22px",
          textAlign: "center",
          color: "#839487",
          fontSize: "12px",
          borderTop: "1px solid rgba(212,175,85,0.15)",
        }}
      >
        © {new Date().getFullYear()} XHARP. All rights reserved.
      </footer>
    </main>
  );
}
