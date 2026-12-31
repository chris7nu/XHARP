 
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "../../../../utils/supabase/client";

type Investor = {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  created_at: string;
};

type Wallet = {
  balance: number;
};

const panel: React.CSSProperties = {
  background: "linear-gradient(145deg, #19251d, #0c130f)",
  padding: 22,
  borderRadius: 16,
  border: "1px solid rgba(212,175,55,0.22)",
  boxShadow: "0 8px 22px rgba(0,0,0,0.2)",
  marginBottom: 22,
};

const th: React.CSSProperties = {
  padding: 13,
  textAlign: "left",
  background: "#26372b",
  color: "#e8c76a",
  borderBottom: "1px solid #3b4b3e",
  fontSize: 12,
  whiteSpace: "nowrap",
};

const td: React.CSSProperties = {
  padding: 13,
  borderBottom: "1px solid #29362d",
  color: "#d1d9d2",
  fontSize: 13,
  whiteSpace: "nowrap",
};

export default function InvestorProfilePage() {
  const params = useParams();
  const router = useRouter();
  const [supabase] = useState(() => createClient());

  const investorId = params.id as string;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [investor, setInvestor] = useState<Investor | null>(null);
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [investments, setInvestments] = useState<any[]>([]);
  const [deposits, setDeposits] = useState<any[]>([]);
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [referrals, setReferrals] = useState<any[]>([]);

  useEffect(() => {
    async function loadProfile() {
      const { data: userData } = await supabase.auth.getUser();

      if (!userData.user) {
        router.replace("/login");
        return;
      }

      const { data: isAdmin, error: adminError } =
        await supabase.rpc("is_xharp_admin");

      if (adminError || !isAdmin) {
        router.replace("/dashboard");
        return;
      }

      const results = await Promise.all([
        supabase.from("profiles")
          .select("id,full_name,email,phone,created_at")
          .eq("id", investorId)
          .single(),

        supabase.from("wallets")
          .select("balance")
          .eq("user_id", investorId)
          .maybeSingle(),

        supabase.from("investments")
          .select("*")
          .eq("user_id", investorId)
          .order("created_at", { ascending: false }),

        supabase.from("deposit_requests")
          .select("*")
          .eq("user_id", investorId)
          .order("created_at", { ascending: false }),

        supabase.from("withdrawal_requests")
          .select("*")
          .eq("user_id", investorId)
          .order("created_at", { ascending: false }),

        supabase.from("referrals")
          .select("*")
          .eq("referrer_id", investorId)
          .order("created_at", { ascending: false }),
      ]);

      const [
        profileResult,
        walletResult,
        investmentResult,
        depositResult,
        withdrawalResult,
        referralResult,
      ] = results;

      if (profileResult.error) {
        setError(profileResult.error.message);
        setLoading(false);
        return;
      }

      setInvestor(profileResult.data);
      setWallet(walletResult.data);
      setInvestments(investmentResult.data ?? []);
      setDeposits(depositResult.data ?? []);
      setWithdrawals(withdrawalResult.data ?? []);
      setReferrals(referralResult.data ?? []);

      const otherError =
        walletResult.error ||
        investmentResult.error ||
        depositResult.error ||
        withdrawalResult.error ||
        referralResult.error;

      if (otherError) {
        setError(otherError.message);
      }

      setLoading(false);
    }

    loadProfile();
  }, [investorId, router, supabase]);

  const money = (amount: number | string | null | undefined) =>
    `GH₵ ${Number(amount ?? 0).toFixed(2)}`;

  const date = (value: string | null | undefined) =>
    value ? new Date(value).toLocaleDateString() : "—";

  const sectionTitle = (title: string, count: number) => (
    <h2 style={{
      color: "#e8c76a",
      fontSize: 18,
      marginBottom: 16,
    }}>
      {title} ({count})
    </h2>
  );

  function historyTable(
    title: string,
    rows: any[],
    columns: { label: string; value: (row: any) => string }[]
  ) {
    return (
      <section style={panel}>
        {sectionTitle(title, rows.length)}

        {rows.length === 0 ? (
          <p style={{ color: "#9ca99f", fontSize: 13 }}>
            No records available yet.
          </p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{
              width: "100%",
              borderCollapse: "collapse",
              minWidth: 550,
            }}>
              <thead>
                <tr>
                  {columns.map((column) => (
                    <th key={column.label} style={th}>
                      {column.label}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {rows.map((row, index) => (
                  <tr key={row.id ?? index}>
                    {columns.map((column) => (
                      <td key={column.label} style={td}>
                        {column.value(row)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    );
  }

  if (loading) {
    return (
      <main style={{
        minHeight: "100vh",
        background: "#0b100d",
        color: "#e8c76a",
        padding: 30,
      }}>
        Loading investor profile...
      </main>
    );
  }

  if (error || !investor) {
    return (
      <main style={{
        minHeight: "100vh",
        background: "#0b100d",
        padding: 30,
        color: "white",
      }}>
        <p style={{ color: "#f87171", marginBottom: 15 }}>
          {error || "Investor profile not found."}
        </p>

        <button onClick={() => router.push("/admin")}>
          Back to Admin
        </button>
      </main>
    );
  }

  return (
    <main style={{
      minHeight: "100vh",
      background: "radial-gradient(circle at top, #1d3022, #080d0a 65%)",
      padding: 20,
      color: "#f8fafc",
    }}>
      <div style={{ maxWidth: 1200, margin: "auto" }}>

        <button
          onClick={() => router.push("/admin")}
          style={{
            padding: "12px 18px",
            border: "1px solid #8d702c",
            borderRadius: 9,
            background: "linear-gradient(145deg, #d9b85d, #96701f)",
            color: "#17130a",
            fontWeight: 900,
            cursor: "pointer",
            marginBottom: 22,
            boxShadow: "0 4px 0 #614716",
          }}
        >
          ← BACK TO ADMIN
        </button>

        {/* INVESTOR DETAILS */}
        <section style={panel}>
          <p style={{
            color: "#e8c76a",
            fontSize: 11,
            fontWeight: 900,
            letterSpacing: 2,
          }}>
            XHARP INVESTOR MANAGEMENT
          </p>

          <h1 style={{
            fontSize: 25,
            marginTop: 12,
            color: "#ffffff",
          }}>
            {investor.full_name}
          </h1>

          <p style={{ color: "#a7b5aa", marginTop: 10 }}>
            {investor.email || "No email registered"}
          </p>

          <p style={{ color: "#a7b5aa", marginTop: 6 }}>
            {investor.phone || "No phone number registered"}
          </p>

          <p style={{ color: "#a7b5aa", marginTop: 6 }}>
            Registered: {date(investor.created_at)}
          </p>

          <p style={{
            color: "#78877c",
            fontSize: 11,
            marginTop: 14,
            wordBreak: "break-all",
          }}>
            Investor ID: {investor.id}
          </p>
        </section>

        {/* WALLET */}
        <h2 style={{
          color: "#e8c76a",
          marginBottom: 15,
          fontSize: 19,
        }}>
          Wallet Overview
        </h2>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))",
          gap: 15,
          marginBottom: 25,
        }}>
          <div style={{
            ...panel,
            border: "1px solid rgba(212,175,55,0.45)",
          }}>
            <p style={{ color: "#a7b5aa", fontSize: 13 }}>
              Available Wallet Balance
            </p>

            <h2 style={{
              color: "#e8c76a",
              fontSize: 27,
              marginTop: 13,
            }}>
              {money(wallet?.balance)}
            </h2>
          </div>

          <div style={panel}>
            <p style={{ color: "#a7b5aa", fontSize: 13 }}>
              Total Investments
            </p>

            <h2 style={{
              color: "#4ade80",
              fontSize: 27,
              marginTop: 13,
            }}>
              {investments.length}
            </h2>
          </div>

          <div style={panel}>
            <p style={{ color: "#a7b5aa", fontSize: 13 }}>
              Active Investments
            </p>

            <h2 style={{
              color: "#4ade80",
              fontSize: 27,
              marginTop: 13,
            }}>
              {investments.filter(
                (item) => item.status === "active"
              ).length}
            </h2>
          </div>
        </div>

        {/* INVESTMENTS */}
        {historyTable("Investment History", investments, [
          { label: "Package", value: r => r.package_name || "—" },
          { label: "Principal", value: r => money(r.principal) },
          { label: "Hourly Rate", value: r => `${Number(r.hourly_rate ?? 0) * 100}%` },
          { label: "Duration", value: r => `${Number(r.duration_hours ?? 0)} hours` },
          { label: "Total Returns", value: r => money(r.total_returns) },
          { label: "Total Payout", value: r => money(r.total_payout) },
          { label: "Status", value: r => r.status || "—" },
          { label: "Start Date", value: r => date(r.start_date || r.created_at) },
          { label: "Maturity", value: r => date(r.maturity_date) },
        ])}

        {/* DEPOSITS */}
        {historyTable("Deposit History", deposits, [
          { label: "Amount", value: r => money(r.amount) },
          { label: "Payment Reference", value: r => r.payment_reference || "—" },
          { label: "Status", value: r => r.status || "—" },
          { label: "Date", value: r => date(r.created_at) },
        ])}

        {/* WITHDRAWALS */}
        {historyTable("Withdrawal History", withdrawals, [
          { label: "Requested", value: r => money(r.requested_amount) },
          { label: "Fee", value: r => money(r.fee_amount) },
          { label: "Net Amount", value: r => money(r.net_amount) },
          { label: "Status", value: r => r.status || "—" },
          { label: "Date", value: r => date(r.created_at) },
        ])}

        {/* REFERRALS */}
        {historyTable("Referral Activity", referrals, [
          { label: "Referred Investor ID", value: r => r.referred_user_id || "—" },
          { label: "First Investment", value: r => money(r.first_investment_amount) },
          { label: "Commission Rate", value: r => `${Number(r.commission_rate ?? 0) * 100}%` },
          { label: "Commission", value: r => money(r.commission_amount) },
          { label: "Status", value: r => r.status || "—" },
          { label: "Date", value: r => date(r.created_at) },
        ])}

      </div>
    </main>
  );
}
