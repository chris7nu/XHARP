 
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../utils/supabase/client";
import PushNotificationSetup from "./PushNotificationSetup";

 type Investor = {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  created_at: string;
  balance: number;
};

type DepositRequest = {
  id: string;
  user_id: string;
  amount: number;
  payment_method: string;
  payment_reference: string | null;
  status: string;
  created_at: string;
  investor_name: string;
  investor_phone: string;
};
type WithdrawalRequest = {
  id: string;
  user_id: string;
  requested_amount: number;
  fee_amount: number;
  net_amount: number;
  status: string;
  payment_method: string;
  payment_details: string | null;
  admin_note: string | null;
  created_at: string;
  investor_name: string;
  investor_phone: string;
};

type InvestmentRecord = {
  id: string;
  user_id: string;
  package_name: string;
  principal: number;
  daily_rate: number;
  duration_days: number;
  start_date: string;
  maturity_date: string;
  total_returns: number;
  status: string;
  created_at: string;
  investor_name: string;
  investor_phone: string;
};

 type InvestmentPackage = {
  id: string;
  package_name: string;
  amount: number;
  description: string | null;
  is_active: boolean;
  image_url: string | null;
  created_at: string;
};

export default function AdminPage() {
  const router = useRouter();
  const [supabase] = useState(() => createClient());
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("Overview");
  const [error, setError] = useState("");
  const [investors, setInvestors] = useState<Investor[]>([]);
 const [depositsList, setDepositsList] = useState<DepositRequest[]>([]);
 const [processingDeposit, setProcessingDeposit] = useState("");
 const [withdrawalsList, setWithdrawalsList] = useState<WithdrawalRequest[]>([]);
 const [investmentsList, setInvestmentsList] = useState<InvestmentRecord[]>([]);
 const [packagesList, setPackagesList] = useState<InvestmentPackage[]>([]);
const [packageName, setPackageName] = useState("");
const [packageAmount, setPackageAmount] = useState("");
const [packageDescription, setPackageDescription] = useState("");
const [packageDuration, setPackageDuration] = useState("");
const [editingPackageId, setEditingPackageId] = useState("");
const [savingPackage, setSavingPackage] = useState(false);
 const [packageImage, setPackageImage] = useState<File | null>(null);
const [packageImagePreview, setPackageImagePreview] = useState("");
const [processingWithdrawal, setProcessingWithdrawal] = useState("");

  const [stats, setStats] = useState({
    investors: 0,
    deposits: 0,
    withdrawals: 0,
    investments: 0,
  });

   const menu = [
  "Overview",
  "Investors",
  "Deposits",
  "Withdrawals",
  "Investments",
  "Packages",
  "Referrals",
  "Transactions",
  "Notifications",
  "Settings",
];

  useEffect(() => {
    async function loadAdminData() {
      const { data: userData, error: userError } =
        await supabase.auth.getUser();

      if (userError || !userData.user) {
        router.replace("/login");
        return;
      }

      const { data: isAdmin, error: adminError } =
        await supabase.rpc("is_xharp_admin");

      if (adminError || !isAdmin) {
        router.replace("/dashboard");
        return;
      }
  
const [
  profiles,
  wallets,
  deposits,
  withdrawals,
  investments,
  depositRecords,
  withdrawalRecords,
  investmentRecords,
  packageRecords,
] = await Promise.all([
  supabase.from("profiles")
    .select("id, full_name, email, phone, created_at"),

  supabase.from("wallets")
  .select("user_id, balance"),
 
  supabase.from("deposit_requests")
    .select("*", { count: "exact", head: true })
    .eq("status", "pending"),

  supabase.from("withdrawal_requests")
    .select("*", { count: "exact", head: true })
    .eq("status", "pending"),

  supabase.from("investments")
    .select("*", { count: "exact", head: true })
    .eq("status", "active"),

  supabase.from("deposit_requests")
    .select("*")
    .order("created_at", { ascending: false }),

  supabase.from("withdrawal_requests")
    .select("*")
    .order("created_at", { ascending: false }),

  supabase.from("investments")
    .select("*")
    .order("created_at", { ascending: false }),

  supabase.from("investment_packages")
    .select("*")
    .order("created_at", { ascending: false }),
]);

const queryError =
  profiles.error ||
  wallets.error ||
  deposits.error ||
  withdrawals.error ||
  investments.error ||
  depositRecords.error ||
  withdrawalRecords.error ||
  packageRecords.error ||
  investmentRecords.error;

if (queryError) {
  setError(queryError.message);
  setLoading(false);
  return;
}
     
      const walletMap = new Map(
        (wallets.data ?? []).map((wallet) => [
          wallet.user_id,
          wallet,
        ])
      );

      const investorList: Investor[] = (profiles.data ?? []).map(
        (profile) => {
          const wallet = walletMap.get(profile.id);

          return {
          id: profile.id,
          full_name: profile.full_name || "Unnamed Investor",
          email: profile.email,
          phone: profile.phone,
          created_at: profile.created_at,
          balance: Number(wallet?.balance ?? 0),
         };
        }
      );
     const profileMap = new Map(
  (profiles.data ?? []).map((profile) => [profile.id, profile])
);

const depositList: DepositRequest[] = (depositRecords.data ?? []).map(
  (deposit) => {
    const profile = profileMap.get(deposit.user_id);

    return {
      id: deposit.id,
      user_id: deposit.user_id,
      amount: Number(deposit.amount),
      payment_method: deposit.payment_method,
      payment_reference: deposit.payment_reference,
      status: deposit.status,
      created_at: deposit.created_at,
      investor_name: profile?.full_name || "Unknown Investor",
      investor_phone: profile?.phone || "—",
    };
  }
);

setDepositsList(depositList);
 const withdrawalList: WithdrawalRequest[] = (
  withdrawalRecords.data ?? []
).map((withdrawal) => {
  const profile = profileMap.get(withdrawal.user_id);

  return {
    id: withdrawal.id,
    user_id: withdrawal.user_id,
    requested_amount: Number(withdrawal.requested_amount),
    fee_amount: Number(withdrawal.fee_amount),
    net_amount: Number(withdrawal.net_amount),
    status: withdrawal.status,
    payment_method: withdrawal.payment_method,
    payment_details: withdrawal.payment_details,
    admin_note: withdrawal.admin_note,
    created_at: withdrawal.created_at,
    investor_name: profile?.full_name || "Unknown Investor",
    investor_phone: profile?.phone || "—",
  };
});

setWithdrawalsList(withdrawalList);
     
const investmentList: InvestmentRecord[] = (
  investmentRecords.data ?? []
).map((investment) => {
  const profile = profileMap.get(investment.user_id);

  return {
    id: investment.id,
    user_id: investment.user_id,
    package_name: investment.package_name,
    principal: Number(investment.principal),
    daily_rate: Number(investment.daily_rate),
    duration_days: Number(investment.duration_days),
    start_date: investment.start_date,
    maturity_date: investment.maturity_date,
    total_returns: Number(investment.total_returns),
    status: investment.status,
    created_at: investment.created_at,
    investor_name: profile?.full_name || "Unknown Investor",
    investor_phone: profile?.phone || "—",
  };
});

setInvestmentsList(investmentList);

      setInvestors(investorList);
     
const packageList: InvestmentPackage[] = (
  packageRecords.data ?? []
).map((pkg) => ({
  id: pkg.id,
  package_name: pkg.package_name,
  amount: Number(pkg.amount),
  description: pkg.description,
  duration_days: Number(pkg.duration_days),
  is_active: pkg.is_active,
  image_url: pkg.image_url,
  created_at: pkg.created_at,
}));

setPackagesList(packageList);

      setStats({
        investors: profiles.data?.length ?? 0,
        deposits: deposits.count ?? 0,
        withdrawals: withdrawals.count ?? 0,
        investments: investments.count ?? 0,
      });

      setLoading(false);
    }

    loadAdminData();
  }, [router, supabase]);
 async function approveDeposit(id: string) {
  const confirmed = window.confirm(
    "Have you independently confirmed that this payment was received?"
  );

  if (!confirmed) return;

  setProcessingDeposit(id);
  setError("");

  const { error } = await supabase.rpc("approve_xharp_deposit", {
    p_deposit_id: id,
    p_admin_note: "Payment verified and approved",
  });

  setProcessingDeposit("");

  if (error) {
    setError(error.message);
    return;
  }

  window.location.reload();
}

async function rejectDeposit(id: string) {
  const note = window.prompt("Enter the reason for rejecting this deposit:");

  if (!note || !note.trim()) return;

  setProcessingDeposit(id);
  setError("");

  const { error } = await supabase.rpc("reject_xharp_deposit", {
    p_deposit_id: id,
    p_admin_note: note.trim(),
  });

  setProcessingDeposit("");

  if (error) {
    setError(error.message);
    return;
  }

  window.location.reload();
}
 async function approveWithdrawal(id: string) {
  const confirmed = window.confirm(
    "Do you want to approve this withdrawal request?"
  );

  if (!confirmed) return;

  setProcessingWithdrawal(id);
  setError("");

  const { error } = await supabase.rpc("approve_xharp_withdrawal", {
    p_withdrawal_id: id,
    p_admin_note: "Withdrawal approved",
  });

  setProcessingWithdrawal("");

  if (error) {
    setError(error.message);
    return;
  }

  window.location.reload();
}
 async function rejectWithdrawal(id: string) {
  const note = window.prompt(
    "Enter the reason for rejecting this withdrawal:"
  );

  if (!note || !note.trim()) return;

  setProcessingWithdrawal(id);
  setError("");

  const { error } = await supabase.rpc("reject_xharp_withdrawal", {
    p_withdrawal_id: id,
    p_admin_note: note.trim(),
  });

  setProcessingWithdrawal("");

  if (error) {
    setError(error.message);
    return;
  }

  window.location.reload();
}
 async function markWithdrawalPaid(id: string) {
  const confirmed = window.confirm(
    "Have you actually sent the withdrawal payment to the investor?"
  );

  if (!confirmed) return;

  setProcessingWithdrawal(id);
  setError("");

  const { error } = await supabase.rpc("mark_xharp_withdrawal_paid", {
    p_withdrawal_id: id,
    p_admin_note: "Payment sent and confirmed",
  });

  setProcessingWithdrawal("");

  if (error) {
    setError(error.message);
    return;
  }

  window.location.reload();
}
 
async function savePackage() {
  const amount = Number(packageAmount);

  if (
    !packageName.trim() ||
    !Number.isFinite(amount) ||
    amount <= 0
  ) {
    setError("Enter a valid package name and investment amount.");
    return;
  }

  setSavingPackage(true);
  setError("");

  const packageData: {
    package_name: string;
    amount: number;
    description: string | null;
    image_url?: string | null;
  } = {
    package_name: packageName.trim(),
    amount,
    description: packageDescription.trim() || null,
  };

  if (packageImage) {
    const safeFileName = packageImage.name.replace(
      /[^a-zA-Z0-9.-]/g,
      "-"
    );
    const imagePath = `${Date.now()}-${safeFileName}`;

    const { error: uploadError } = await supabase.storage
      .from("investment-packages")
      .upload(imagePath, packageImage, {
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      setSavingPackage(false);
      setError(uploadError.message);
      return;
    }

    const { data } = supabase.storage
      .from("investment-packages")
      .getPublicUrl(imagePath);

    packageData.image_url = data.publicUrl;
  }

  const { error } = editingPackageId
    ? await supabase
        .from("investment_packages")
        .update(packageData)
        .eq("id", editingPackageId)
    : await supabase
        .from("investment_packages")
        .insert(packageData);

  setSavingPackage(false);

  if (error) {
    setError(error.message);
    return;
  }

  window.alert("XHARP investment package saved successfully.");
  window.location.reload();
}

function editPackage(pkg: InvestmentPackage) {
  setEditingPackageId(pkg.id);
  setPackageName(pkg.package_name);
  setPackageAmount(String(pkg.amount));
  setPackageDescription(pkg.description || "");
  setPackageImage(null);
  setPackageImagePreview(pkg.image_url || "");
}

async function togglePackageStatus(pkg: InvestmentPackage) {
  const { error } = await supabase
    .from("investment_packages")
    .update({ is_active: !pkg.is_active })
    .eq("id", pkg.id);

  if (error) {
    setError(error.message);
    return;
  }

  window.location.reload();
}

  async function logout() {
    await supabase.auth.signOut();
    router.replace("/login");
    router.refresh();
  }

  if (loading) {
    return <main style={{ padding: 30 }}>Loading administrator dashboard...</main>;
  }

  const cards = [
    ["Total Investors", stats.investors],
    ["Pending Deposits", stats.deposits],
    ["Pending Withdrawals", stats.withdrawals],
    ["Active Investments", stats.investments],
  ];

  return (
    <main style={{
      minHeight: "100vh",
      background: "#f1f5f9",
      padding: 20,
    }}>
      <div style={{ maxWidth: 1250, margin: "auto" }}>
        <header style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 15,
          marginBottom: 30,
        }}>
          <div>
            <h1 style={{ color: "#172554", fontSize: 28 }}>xharp</h1>
            <p style={{ color: "#64748b" }}>Administrator Panel</p>
          </div>

          <button onClick={logout} style={{
            padding: "11px 20px",
            border: "none",
            borderRadius: 8,
            background: "#dc2626",
            color: "white",
            cursor: "pointer",
          }}>
            Logout
          </button>
        </header>

        <h2 style={{ color: "#172554", fontSize: 23 }}>
          Administration Overview
        </h2>

        <p style={{ color: "#64748b", marginTop: 7 }}>
          Manage xharp investors and financial activities.
        </p>

        <nav style={{
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(135px, 1fr))",
  gap: 12,
  marginTop: 25,
  marginBottom: 28,
}}>
  {menu.map((item) => (
    <button
      key={item}
      onClick={() => setActiveTab(item)}
      style={{
        padding: "15px 10px",
        border: activeTab === item
          ? "1px solid #e5c46b"
          : "1px solid rgba(255,255,255,0.09)",
        borderRadius: 12,
        background: activeTab === item
          ? "linear-gradient(145deg, #c9a64c, #80601e)"
          : "linear-gradient(145deg, #18231d, #0a100d)",
        color: activeTab === item ? "#160f05" : "#d1d5db",
        cursor: "pointer",
        fontWeight: 900,
        fontSize: 12,
        letterSpacing: 0.7,
        boxShadow: activeTab === item
          ? "0 5px 0 #614716, 0 9px 16px rgba(0,0,0,0.3)"
          : "0 4px 0 #050806, 0 7px 12px rgba(0,0,0,0.25)",
        transition: "0.2s",
      }}
    >
      {item.toUpperCase()}
    </button>
  ))}
</nav>

{activeTab === "Overview" && (
  <section style={{ display: "grid", gap: 22 }}>

    <div style={{
      background: "linear-gradient(145deg, #17271d, #080d0a)",
      border: "1px solid rgba(212,175,55,0.35)",
      borderRadius: 18,
      padding: 25,
      boxShadow: "0 10px 25px rgba(0,0,0,0.3)",
    }}>
      <p style={{
        color: "#d4af37",
        fontSize: 11,
        fontWeight: 900,
        letterSpacing: 2,
      }}>
        XHARP CONTROL CENTRE
      </p>

      <h2 style={{
        color: "#f8fafc",
        fontSize: 25,
        marginTop: 10,
      }}>
        Administration Overview
      </h2>

      <p style={{
        color: "#a7b5aa",
        fontSize: 13,
        marginTop: 8,
        lineHeight: 1.7,
      }}>
        Monitor investors, manage financial activities and control
        the XHARP investment platform.
      </p>
    </div>

    <div style={{
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
      gap: 16,
    }}>
      {[
        {
          title: "TOTAL INVESTORS",
          value: stats.investors,
          icon: "👥",
        },
        {
          title: "PENDING DEPOSITS",
          value: stats.deposits,
          icon: "💰",
        },
        {
          title: "PENDING WITHDRAWALS",
          value: stats.withdrawals,
          icon: "🏦",
        },
        {
          title: "ACTIVE INVESTMENTS",
          value: stats.investments,
          icon: "📈",
        },
      ].map((card) => (
        <div
          key={card.title}
          style={{
            background: "linear-gradient(145deg, #19251e, #0b110d)",
            border: "1px solid rgba(212,175,55,0.2)",
            borderRadius: 15,
            padding: 22,
            boxShadow: "0 7px 0 #050806, 0 12px 20px rgba(0,0,0,0.25)",
          }}
        >
          <div style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}>
            <span style={{ color: "#a8b5aa", fontSize: 11, fontWeight: 800 }}>
              {card.title}
            </span>

            <span style={{ fontSize: 23 }}>
              {card.icon}
            </span>
          </div>

          <h3 style={{
            color: "#e8c76a",
            fontSize: 32,
            marginTop: 17,
            fontWeight: 900,
          }}>
            {card.value}
          </h3>
        </div>
      ))}
    </div>

    <div style={{
      background: "linear-gradient(145deg, #18231d, #0a100d)",
      border: "1px solid rgba(255,255,255,0.08)",
      borderRadius: 15,
      padding: 22,
    }}>
      <h3 style={{
        color: "#e8c76a",
        fontSize: 17,
        marginBottom: 16,
      }}>
        QUICK ADMIN ACCESS
      </h3>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
        gap: 12,
      }}>
        {["Deposits", "Withdrawals", "Investors", "Packages"].map((item) => (
          <button
            key={item}
            onClick={() => setActiveTab(item)}
            style={{
              padding: 14,
              borderRadius: 10,
              border: "1px solid rgba(212,175,55,0.25)",
              background: "#111b15",
              color: "#f1d78c",
              fontWeight: 800,
              cursor: "pointer",
            }}
          >
            MANAGE {item.toUpperCase()}
          </button>
        ))}
      </div>
    </div>

    <PushNotificationSetup />

  </section>
)}
        {activeTab === "Overview" && (
          <section style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
            gap: 16,
          }}>
            {cards.map(([title, value]) => (
              <div key={String(title)} style={{
                background: "white",
                padding: 24,
                borderRadius: 12,
                border: "1px solid #e2e8f0",
              }}>
                <p style={{ color: "#64748b" }}>{title}</p>
                <h3 style={{
                  color: "#172554",
                  fontSize: 27,
                  marginTop: 12,
                }}>
                  {value}
                </h3>
              </div>
            ))}
          </section>
        )}

         
{activeTab === "Investors" && (
  <section style={{
    background: "linear-gradient(145deg, #17231b, #0a100d)",
    padding: 22,
    borderRadius: 16,
    border: "1px solid rgba(212,175,55,0.25)",
    boxShadow: "0 8px 20px rgba(0,0,0,0.25)",
  }}>
    <div style={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      flexWrap: "wrap",
      gap: 12,
      marginBottom: 20,
    }}>
      <div>
        <h3 style={{ color: "#e8c76a", fontSize: 21 }}>
          Investor Management
        </h3>
        <p style={{ color: "#9ca99f", fontSize: 12, marginTop: 6 }}>
          View registered investors and their wallet balances.
        </p>
      </div>

      <div style={{
        background: "#26372b",
        padding: "10px 16px",
        borderRadius: 9,
        color: "#e8c76a",
        fontWeight: 900,
      }}>
        {investors.length} INVESTORS
      </div>
    </div>

    {investors.length === 0 ? (
      <p style={{ color: "#a7b5aa" }}>No investors found.</p>
    ) : (
      <div style={{ overflowX: "auto" }}>
        <table style={{
          width: "100%",
          borderCollapse: "collapse",
          minWidth: 750,
          textAlign: "left",
        }}>
          <thead>
            <tr style={{ background: "#26372b" }}>
              {[
                "Investor",
                "Email",
                "Phone",
                "Wallet Balance",
                "Registration Date",
                "Profile",
              ].map((heading) => (
                <th key={heading} style={{
                  padding: 13,
                  color: "#e8c76a",
                  fontSize: 12,
                  whiteSpace: "nowrap",
                }}>
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {investors.map((investor) => (
              <tr key={investor.id}>
                <td style={{
                  padding: 13,
                  color: "#f8fafc",
                  borderBottom: "1px solid #29362d",
                  fontWeight: 800,
                }}>
                  {investor.full_name}
                </td>

                <td style={{
                  padding: 13,
                  color: "#cbd5d0",
                  borderBottom: "1px solid #29362d",
                }}>
                  {investor.email || "—"}
                </td>

                <td style={{
                  padding: 13,
                  color: "#cbd5d0",
                  borderBottom: "1px solid #29362d",
                }}>
                  {investor.phone || "—"}
                </td>

                <td style={{
                  padding: 13,
                  color: "#e8c76a",
                  borderBottom: "1px solid #29362d",
                  fontWeight: 900,
                }}>
                  GH₵ {investor.balance.toFixed(2)}
                </td>

                <td style={{
                  padding: 13,
                  color: "#cbd5d0",
                  borderBottom: "1px solid #29362d",
                }}>
                  {new Date(investor.created_at).toLocaleDateString()}
                </td>

                <td style={{
                  padding: 13,
                  borderBottom: "1px solid #29362d",
                }}>
                  <button
                    onClick={() =>
                      router.push(`/admin/investors/${investor.id}`)
                    }
                    style={{
                      padding: "9px 13px",
                      background: "linear-gradient(145deg, #d9b85d, #96701f)",
                      color: "#17130a",
                      border: "none",
                      borderRadius: 8,
                      fontWeight: 900,
                      cursor: "pointer",
                      boxShadow: "0 3px 0 #614716",
                    }}
                  >
                    VIEW PROFILE
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
  </section>
)}

        
{activeTab === "Deposits" && (
  <section style={{
    background: "white",
    padding: 20,
    borderRadius: 12,
    border: "1px solid #e2e8f0",
  }}>
    <h3 style={{ color: "#172554", fontSize: 21, marginBottom: 18 }}>
      Deposit Requests ({depositsList.length})
    </h3>

    {depositsList.length === 0 ? (
      <p style={{ color: "#64748b" }}>
        No deposit requests have been submitted yet.
      </p>
    ) : (
      <div style={{ overflowX: "auto" }}>
        <table style={{
          width: "100%",
          borderCollapse: "collapse",
          minWidth: 750,
          textAlign: "left",
        }}>
          <thead>
            <tr style={{ background: "#f8fafc" }}>
              {["Investor", "Phone", "Amount", "Method", "Reference", "Status", "Date", "Actions"].map((heading) => (
                <th key={heading} style={{
                  padding: 12,
                  color: "#475569",
                  borderBottom: "1px solid #e2e8f0",
                  fontSize: 13,
                }}>
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

        <tbody>
  {depositsList.map((deposit) => (
    <tr key={deposit.id}>
      <td style={{ padding: 12, borderBottom: "1px solid #eee" }}>
        {deposit.investor_name}
      </td>
      <td style={{ padding: 12, borderBottom: "1px solid #eee" }}>
        {deposit.investor_phone}
      </td>
      <td style={{ padding: 12, borderBottom: "1px solid #eee" }}>
        GH₵ {deposit.amount.toFixed(2)}
      </td>
      <td style={{ padding: 12, borderBottom: "1px solid #eee" }}>
        {deposit.payment_method}
      </td>
      <td style={{ padding: 12, borderBottom: "1px solid #eee" }}>
        {deposit.payment_reference || "—"}
      </td>
      <td style={{ padding: 12, borderBottom: "1px solid #eee" }}>
        {deposit.status}
      </td>
      <td style={{ padding: 12, borderBottom: "1px solid #eee" }}>
        {new Date(deposit.created_at).toLocaleDateString()}
      </td>
      <td style={{ padding: 12, borderBottom: "1px solid #eee" }}>
        {deposit.status === "pending" ? (
          <div style={{ display: "flex", gap: 8 }}>
            <button
              onClick={() => approveDeposit(deposit.id)}
              disabled={processingDeposit === deposit.id}
              style={{
                background: "#16a34a",
                color: "white",
                padding: "8px 12px",
                border: "none",
                borderRadius: 6,
                cursor: "pointer",
              }}
            >
              {processingDeposit === deposit.id ? "Processing..." : "Approve"}
            </button>

            <button
              onClick={() => rejectDeposit(deposit.id)}
              disabled={processingDeposit === deposit.id}
              style={{
                background: "#dc2626",
                color: "white",
                padding: "8px 12px",
                border: "none",
                borderRadius: 6,
                cursor: "pointer",
              }}
            >
              Reject
            </button>
          </div>
        ) : (
          "—"
        )}
      </td>
    </tr>
  ))}
</tbody>
        </table>
      </div>
    )}
  </section>
)}
       {activeTab === "Withdrawals" && (
  <section style={{
    background: "white",
    padding: 20,
    borderRadius: 12,
    border: "1px solid #e2e8f0",
  }}>
    <h3 style={{ color: "#172554", fontSize: 21, marginBottom: 18 }}>
      Withdrawal Requests ({withdrawalsList.length})
    </h3>

    {withdrawalsList.length === 0 ? (
      <p style={{ color: "#64748b" }}>
        No withdrawal requests have been submitted yet.
      </p>
    ) : (
      <div style={{ overflowX: "auto" }}>
        <table style={{
          width: "100%",
          borderCollapse: "collapse",
          minWidth: 950,
          textAlign: "left",
        }}>
          <thead>
            <tr style={{ background: "#f8fafc" }}>
               {["Investor", "Phone", "Requested", "Fee", "Net Amount", "Method", "Payment Details", "Status", "Date", "Actions"].map((heading) => (
                <th key={heading} style={{
                  padding: 12,
                  color: "#475569",
                  borderBottom: "1px solid #e2e8f0",
                  fontSize: 13,
                }}>
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

         
<tbody>
  {withdrawalsList.map((withdrawal) => (
    <tr key={withdrawal.id}>
      <td style={{ padding: 12, borderBottom: "1px solid #eee" }}>
        {withdrawal.investor_name}
      </td>
      <td style={{ padding: 12, borderBottom: "1px solid #eee" }}>
        {withdrawal.investor_phone}
      </td>
      <td style={{ padding: 12, borderBottom: "1px solid #eee" }}>
        GH₵ {withdrawal.requested_amount.toFixed(2)}
      </td>
      <td style={{ padding: 12, borderBottom: "1px solid #eee" }}>
        GH₵ {withdrawal.fee_amount.toFixed(2)}
      </td>
      <td style={{ padding: 12, borderBottom: "1px solid #eee" }}>
        GH₵ {withdrawal.net_amount.toFixed(2)}
      </td>
      <td style={{ padding: 12, borderBottom: "1px solid #eee" }}>
        {withdrawal.payment_method}
      </td>
      <td style={{ padding: 12, borderBottom: "1px solid #eee" }}>
        {withdrawal.payment_details || "—"}
      </td>
      <td style={{ padding: 12, borderBottom: "1px solid #eee" }}>
        {withdrawal.status}
      </td>
      <td style={{ padding: 12, borderBottom: "1px solid #eee" }}>
        {new Date(withdrawal.created_at).toLocaleDateString()}
      </td>
      <td style={{ padding: 12, borderBottom: "1px solid #eee" }}>
        {withdrawal.status === "pending" && (
          <>
            <button
              onClick={() => approveWithdrawal(withdrawal.id)}
              disabled={processingWithdrawal === withdrawal.id}
              style={{ marginRight: 6, padding: "7px 10px", background: "#16a34a", color: "white", border: "none", borderRadius: 5, cursor: "pointer" }}
            >
              Approve
            </button>
            <button
              onClick={() => rejectWithdrawal(withdrawal.id)}
              disabled={processingWithdrawal === withdrawal.id}
              style={{ padding: "7px 10px", background: "#dc2626", color: "white", border: "none", borderRadius: 5, cursor: "pointer" }}
            >
              Reject
            </button>
          </>
        )}

        {withdrawal.status === "approved" && (
          <button
            onClick={() => markWithdrawalPaid(withdrawal.id)}
            disabled={processingWithdrawal === withdrawal.id}
            style={{ padding: "7px 10px", background: "#2563eb", color: "white", border: "none", borderRadius: 5, cursor: "pointer" }}
          >
            Mark as Paid
          </button>
        )}

        {withdrawal.status === "paid" && "Payment completed"}

        {withdrawal.status === "rejected" && "Request rejected"}
      </td>
    </tr>
  ))}
</tbody>

        </table>
      </div>
    )}
  </section>
)}
       
{activeTab === "Investments" && (
  <section style={{
    background: "white",
    padding: 25,
    borderRadius: 12,
    border: "1px solid #e2e8f0",
    overflowX: "auto",
  }}>
    <h3 style={{ color: "#172554", fontSize: 21, marginBottom: 20 }}>
      Investment Records ({investmentsList.length})
    </h3>

    {investmentsList.length === 0 ? (
      <p style={{ color: "#64748b" }}>
        No investment records found yet.
      </p>
    ) : (
      <table style={{
        width: "100%",
        borderCollapse: "collapse",
        minWidth: 1100,
        textAlign: "left",
      }}>
        <thead>
          <tr>
            {[
              "Investor",
              "Phone",
              "Package",
              "Principal",
              "Daily Rate",
              "Duration",
              "Total Returns",
              "Start Date",
              "Maturity Date",
              "Status",
            ].map((heading) => (
              <th key={heading} style={{
                padding: 12,
                background: "#f8fafc",
                borderBottom: "1px solid #e2e8f0",
                color: "#334155",
              }}>
                {heading}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {investmentsList.map((investment) => (
            <tr key={investment.id}>
              <td style={{ padding: 12, borderBottom: "1px solid #eee" }}>
                {investment.investor_name}
              </td>
              <td style={{ padding: 12, borderBottom: "1px solid #eee" }}>
                {investment.investor_phone}
              </td>
              <td style={{ padding: 12, borderBottom: "1px solid #eee" }}>
                {investment.package_name}
              </td>
              <td style={{ padding: 12, borderBottom: "1px solid #eee" }}>
                GH₵ {investment.principal.toFixed(2)}
              </td>
              <td style={{ padding: 12, borderBottom: "1px solid #eee" }}>
                {investment.daily_rate}%
              </td>
              <td style={{ padding: 12, borderBottom: "1px solid #eee" }}>
                {investment.duration_days} days
              </td>
              <td style={{ padding: 12, borderBottom: "1px solid #eee" }}>
                GH₵ {investment.total_returns.toFixed(2)}
              </td>
              <td style={{ padding: 12, borderBottom: "1px solid #eee" }}>
                {new Date(investment.start_date).toLocaleDateString()}
              </td>
              <td style={{ padding: 12, borderBottom: "1px solid #eee" }}>
                {new Date(investment.maturity_date).toLocaleDateString()}
              </td>
              <td style={{ padding: 12, borderBottom: "1px solid #eee" }}>
                {investment.status}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    )}
  </section>
)}
       
{activeTab === "Packages" && (
  <section style={{
    background: "white",
    padding: 25,
    borderRadius: 12,
    border: "1px solid #e2e8f0",
    marginBottom: 20,
  }}>
    <h3 style={{ color: "#172554", fontSize: 21, marginBottom: 20 }}>
      Investment Packages
    </h3>

    <div style={{
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
      gap: 15,
      marginBottom: 20,
    }}>
      <input
        value={packageName}
        onChange={(e) => setPackageName(e.target.value)}
        placeholder="Package name"
        style={{ padding: 12, border: "1px solid #cbd5e1", borderRadius: 7 }}
      />

      <input
        type="number"
        min="0"
        step="0.01"
        value={packageAmount}
        onChange={(e) => setPackageAmount(e.target.value)}
        placeholder="Investment amount (GH₵)"
        style={{ padding: 12, border: "1px solid #cbd5e1", borderRadius: 7 }}
      />

      <input
        type="number"
        min="1"
        step="1"
        value={packageDuration}
        onChange={(e) => setPackageDuration(e.target.value)}
        placeholder="Duration (days)"
        style={{ padding: 12, border: "1px solid #cbd5e1", borderRadius: 7 }}
      />
           <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <label style={{ fontWeight: 600 }}>Package Image</label>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => {
            const file = e.target.files?.[0] ?? null;
            setPackageImage(file);
            setPackageImagePreview(file ? URL.createObjectURL(file) : "");
          }}
        />
        {packageImagePreview && (
          <img
            src={packageImagePreview}
            alt="Package preview"
            style={{
              width: 150,
              height: 100,
              objectFit: "cover",
              borderRadius: 8,
            }}
          />
        )}
      </div>

      <input
        value={packageDescription}
        onChange={(e) => setPackageDescription(e.target.value)}
        placeholder="Package description"
        style={{ padding: 12, border: "1px solid #cbd5e1", borderRadius: 7 }}
      />
    </div>

    <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
      <button
        onClick={savePackage}
        disabled={savingPackage}
        style={{
          padding: "11px 20px",
          background: "#1d4ed8",
          color: "white",
          border: "none",
          borderRadius: 7,
          cursor: "pointer",
        }}
      >
        {savingPackage ? "Saving..." : editingPackageId ? "Update Package" : "Add Package"}
      </button>

      {editingPackageId && (
        <button
          onClick={() => {
            setEditingPackageId("");
            setPackageName("");
            setPackageAmount("");
            setPackageDescription("");
            setPackageDuration("");
            setPackageImage(null);
            setPackageImagePreview("");
          }}
          style={{
            padding: "11px 20px",
            background: "#64748b",
            color: "white",
            border: "none",
            borderRadius: 7,
            cursor: "pointer",
          }}
        >
          Cancel Edit
        </button>
      )}
    </div>

    <h3 style={{ color: "#172554", fontSize: 19, marginTop: 30 }}>
      Existing Packages ({packagesList.length})
    </h3>

    {packagesList.length === 0 ? (
      <p style={{ color: "#64748b", marginTop: 15 }}>
        No investment packages have been created yet.
      </p>
    ) : (
      <div style={{ overflowX: "auto", marginTop: 15 }}>
        <table style={{
          width: "100%",
          minWidth: 750,
          borderCollapse: "collapse",
          textAlign: "left",
        }}>
          <thead>
            <tr>
              {["Image", "Package", "Amount", "Duration", "Description", "Status", "Actions"].map((heading) => (
                <th key={heading} style={{
                  padding: 12,
                  background: "#f8fafc",
                  borderBottom: "1px solid #e2e8f0",
                }}>
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {packagesList.map((pkg) => (
              <tr key={pkg.id}>
               <td style={{ padding: 12, borderBottom: "1px solid #eee" }}>
  {pkg.image_url ? (
    <img
      src={pkg.image_url}
      alt={pkg.package_name}
      style={{
        width: 75,
        height: 55,
        objectFit: "cover",
        borderRadius: 6,
      }}
    />
  ) : (
    "No image"
  )}
</td>

<td style={{ padding: 12, borderBottom: "1px solid #eee" }}>
  {pkg.package_name}
 
                </td>
                <td style={{ padding: 12, borderBottom: "1px solid #eee" }}>
                  GH₵ {pkg.amount.toFixed(2)}
                </td>
                <td style={{ padding: 12, borderBottom: "1px solid #eee" }}>
                  180 days
                </td>
                <td style={{ padding: 12, borderBottom: "1px solid #eee" }}>
                  {pkg.description || "—"}
                </td>
                <td style={{ padding: 12, borderBottom: "1px solid #eee" }}>
                  {pkg.is_active ? "Active" : "Inactive"}
                </td>
                <td style={{ padding: 12, borderBottom: "1px solid #eee" }}>
                  <button
                    onClick={() => editPackage(pkg)}
                    style={{
                      padding: "7px 10px",
                      marginRight: 6,
                      background: "#2563eb",
                      color: "white",
                      border: "none",
                      borderRadius: 5,
                    }}
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => togglePackageStatus(pkg)}
                    style={{
                      padding: "7px 10px",
                      background: pkg.is_active ? "#dc2626" : "#16a34a",
                      color: "white",
                      border: "none",
                      borderRadius: 5,
                    }}
                  >
                    {pkg.is_active ? "Deactivate" : "Activate"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
  </section>
)}

 
{!["Overview", "Investors", "Deposits", "Withdrawals", "Investments", "Packages"].includes(activeTab) && (
  <section style={{
    background: "white",
    padding: 25,
    borderRadius: 12,
    border: "1px solid #e2e8f0",
  }}>
    <h3 style={{ color: "#172554", fontSize: 21 }}>
      {activeTab}
    </h3>
    <p style={{ color: "#64748b", marginTop: 10 }}>
      The {activeTab.toLowerCase()} management section will appear here.
    </p>
  </section>
)}

        {error && (
          <p style={{
            color: "#dc2626",
            background: "#fee2e2",
            padding: 14,
            borderRadius: 8,
            marginTop: 20,
          }}>
            Could not load dashboard data: {error}
          </p>
        )}
      </div>
    </main>
  );
}
