 "use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../utils/supabase/client";

export default function DashboardPage() {
  const router = useRouter();
  const supabase = createClient();

  const [name, setName] = useState("Investor");
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("Overview");
  const [packagesList, setPackagesList] = useState<any[]>([]);
 const [investmentsList, setInvestmentsList] = useState<any[]>([]);
 const [purchaseLoading, setPurchaseLoading] = useState(false);
const [purchasingPackageId, setPurchasingPackageId] = useState("");
const [purchaseMessage, setPurchaseMessage] = useState("");
 const [purchaseBalance, setPurchaseBalance] = useState(0);
const [withdrawableBalance, setWithdrawableBalance] = useState(0);
 const [activeSlide, setActiveSlide] = useState(0);

const slideImages = [
  "/shoppa-slide-1.jpg",
  "/shoppa-slide-2.jpg",
  "/shoppa-slide-3.jpg",
  "/shoppa-slide-4.jpg",
  "/shoppa-slide-5.jpg",
  "/shoppa-slide-6.jpg",
];

useEffect(() => {
  const timer = setInterval(() => {
    setActiveSlide((current) => (current + 1) % slideImages.length);
  }, 5000);

  return () => clearInterval(timer);
}, []);

const [withdrawalAmount, setWithdrawalAmount] = useState("");
const [paymentMethod, setPaymentMethod] = useState("Mobile Money");
const [paymentDetails, setPaymentDetails] = useState("");
 const [mobileNetwork, setMobileNetwork] = useState("MTN");
const [accountName, setAccountName] = useState("");
const [bankName, setBankName] = useState("");
const [accountNumber, setAccountNumber] = useState("");
const [withdrawalMessage, setWithdrawalMessage] = useState("");
const [withdrawalLoading, setWithdrawalLoading] = useState(false);
 const [withdrawalHistory, setWithdrawalHistory] = useState<any[]>([]);
 const [referralCode, setReferralCode] = useState("");
const [referralsList, setReferralsList] = useState<any[]>([]);
 const [transactionsList, setTransactionsList] = useState<any[]>([]);
 const [depositAmount, setDepositAmount] = useState("");
 const [paymentReference, setPaymentReference] = useState("");
const [depositMessage, setDepositMessage] = useState("");
const [depositLoading, setDepositLoading] = useState(false);
const [openingPayment, setOpeningPayment] = useState(false);
const [pendingDepositId, setPendingDepositId] = useState("");
 
 
async function purchasePackage(packageId: string) {
  if (purchaseLoading) return;

  const pkg = packagesList.find((item) => item.id === packageId);

  if (!pkg) {
    setPurchaseMessage("Investment package not found.");
    return;
  }

  const principal = Number(pkg.amount);
  const returns = principal * 0.015 * 4320;
  const totalPayout = principal + returns;

  const confirmed = window.confirm(
    `Confirm purchase of ${pkg.package_name} for GH₵${principal.toFixed(2)}?\n\n` +
    `Duration: 180 days\n` +
    `Hourly return rate: 1.5%\n` +
    `Projected returns: GH₵${returns.toFixed(2)}\n` +
    `Projected total payout: GH₵${totalPayout.toFixed(2)}\n\n` +
    `Your investment starts immediately after confirmation.`
  );

  if (!confirmed) return;

  setPurchaseLoading(true);
  setPurchasingPackageId(packageId);
  setPurchaseMessage("");

  const { data, error } = await supabase.rpc(
    "purchase_xharp_investment",
    { p_package_id: packageId }
  );

  setPurchaseLoading(false);
  setPurchasingPackageId("");

  if (error) {
    setPurchaseMessage(error.message);
    return;
  }

  if (!data?.success) {
    setPurchaseMessage(data?.message || "Purchase could not be completed.");
    return;
  }

  const { data: userData } = await supabase.auth.getUser();

  if (userData.user) {
    const { data: wallet } = await supabase
      .from("wallets")
      .select("balance")
      .eq("user_id", userData.user.id)
      .single();

    if (wallet) {
      setPurchaseBalance(Number(wallet.balance || 0));
      setWithdrawableBalance(0);
    }

    const { data: investments, error: investmentsError } =
      await supabase
        .from("investments")
        .select("id, package_name, principal, hourly_rate, duration_hours, start_date, maturity_date, total_returns, total_payout, status")
        .eq("user_id", userData.user.id)
        .order("created_at", { ascending: false });

    if (investmentsError) {
      console.error("Investment history error:", investmentsError.message);
    } else {
      setInvestmentsList(investments || []);
    }
  }

  setPurchaseMessage(
    `Success! Your ${data.package_name || pkg.package_name} investment is now active.`
  );
}

   
useEffect(() => {
  async function loadUser() {
    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) {
      router.replace("/login");
      return;
    }

    setName(data.user.user_metadata?.full_name || "Investor");

    const { data: packages } = await supabase
      .from("investment_packages")
      .select("*")
      .eq("is_active", true)
      .order("created_at", { ascending: false });

    setPackagesList(packages || []);

    const { data: investments, error: investmentsError } = await supabase
  .from("investments")
  .select("id, package_name, principal, hourly_rate, duration_hours, start_date, maturity_date, total_returns, total_payout, status, paid_at")
  .eq("user_id", data.user.id)
  .order("created_at", { ascending: false });

    if (investmentsError) {
      console.error("Investment history error:", investmentsError.message);
    } else {
      setInvestmentsList(investments || []);
    }

     const { data: wallet, error: walletError } = await supabase
  .from("wallets")
  .select("balance")
  .eq("user_id", data.user.id)
  .single();

if (walletError) {
  console.error("Wallet loading error:", walletError.message);
} else if (wallet) {
  setPurchaseBalance(Number(wallet.balance || 0));
  setWithdrawableBalance(0);
}

    const { data: withdrawals, error: withdrawalsError } = await supabase
      .from("withdrawal_requests")
      .select("id, requested_amount, fee_amount, net_amount, status, payment_method, created_at")
      .eq("user_id", data.user.id)
      .order("created_at", { ascending: false });

    if (withdrawalsError) {
      console.error("Withdrawal history error:", withdrawalsError.message);
    } else {
      setWithdrawalHistory(withdrawals || []);
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("referral_code")
      .eq("id", data.user.id)
      .single();

    if (profileError) {
      console.error("Referral code loading error:", profileError.message);
    } else {
      setReferralCode(profile?.referral_code || "");
    }

     const { data: referrals, error: referralsError } = await supabase
  .from("referrals")
  .select("id, referred_user_id, first_investment_amount, commission_rate, commission_amount, status, created_at, paid_at")
  .eq("referrer_id", data.user.id)
  .order("created_at", { ascending: false });
   
    if (referralsError) {
      console.error("Referral history error:", referralsError.message);
    } else {
      setReferralsList(referrals || []);
    }

    const { data: transactions, error: transactionsError } = await supabase
      .from("transactions")
      .select("*")
      .eq("user_id", data.user.id)
      .order("created_at", { ascending: false })
      .limit(10);

    if (transactionsError) {
      console.error("Transaction loading error:", transactionsError.message);
    } else {
      setTransactionsList(transactions || []);
    }

    setLoading(false);
  }

  loadUser();

  const refreshInterval = setInterval(() => {
    loadUser();
  }, 60000);

  return () => {
    clearInterval(refreshInterval);
  };
}, [router]);

  async function logout() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }
 async function submitWithdrawal() {
  setWithdrawalMessage("");

  const amount = Number(withdrawalAmount);

  if (!Number.isFinite(amount) || amount < 50) {
    setWithdrawalMessage("Minimum withdrawal is GH₵50.");
    return;
  }

  if (amount > withdrawableBalance) {
    setWithdrawalMessage("Insufficient withdrawable balance.");
    return;
  }

  if (!paymentDetails.trim()) {
    setWithdrawalMessage("Enter your Mobile Money number and account name.");
    return;
  }

  setWithdrawalLoading(true);

  const { data, error } = await supabase.rpc(
    "submit_XHARP_withdrawal",
    {
      p_requested_amount: amount,
      p_payment_method: paymentMethod,
      p_payment_details: paymentDetails.trim(),
    }
  );

  setWithdrawalLoading(false);

  if (error) {
    setWithdrawalMessage(error.message);
    return;
  }

  try {
  const notificationResponse = await fetch(
    "/api/admin/notify-new-withdrawal",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        withdrawalId: data.request_id,
      }),
    }
  );

  if (!notificationResponse.ok) {
    console.error("Withdrawal notification could not be sent.");
  }
} catch (notificationError) {
  console.error("Withdrawal notification failed:", notificationError);
}
  setWithdrawableBalance(Number(data.remaining_balance));
  setWithdrawalHistory((previous) => [
  {
    id: data.request_id,
    requested_amount: amount,
    fee_amount: Number(data.fee_amount),
    net_amount: Number(data.net_amount),
    status: "pending",
    payment_method: paymentMethod,
    created_at: new Date().toISOString(),
  },
  ...previous,
]);
  setWithdrawalAmount("");
  setPaymentDetails("");

  setWithdrawalMessage(
    `Withdrawal request submitted. Fee: GH₵${Number(data.fee_amount).toFixed(2)}. You will receive GH₵${Number(data.net_amount).toFixed(2)}.`
  );
}
 
 
async function submitDeposit() {
  setDepositMessage("");

  const amount = Number(depositAmount);

  if (!Number.isFinite(amount) || amount <= 0) {
    setDepositMessage("Enter a valid deposit amount.");
    return;
  }

  setDepositLoading(true);

  const { data: authData, error: authError } =
    await supabase.auth.getUser();

  if (authError || !authData.user) {
    setDepositLoading(false);
    setDepositMessage("Please log in again.");
    return;
  }

  const { data, error } = await supabase
    .from("deposit_requests")
    .insert({
      user_id: authData.user.id,
      amount,
      payment_method: "Xharp",
      status: "pending",
    })
    .select("id")
    .single();

  setDepositLoading(false);

  if (error) {
    setDepositMessage(error.message);
    return;
  }

  setPendingDepositId(data.id);
 try {
  const notificationResponse = await fetch(
    "/api/admin/notify-new-deposit",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        depositId: data.id,
      }),
    }
  );

  if (!notificationResponse.ok) {
    console.error("Deposit notification could not be sent.");
  }
} catch (notificationError) {
  console.error("Deposit notification failed:", notificationError);
}

  window.location.href = "https://www.usexharp.io/pay/make-payment";
}

  const menu = [
    "Overview",
    "My Investments",
    "Wallet",
    "Referrals",
    "Transactions",
    "Notifications",
  ];

  if (loading) {
    return <main style={{ padding: 40 }}>Loading dashboard...</main>;
  }

  return (
    <main style={{
  minHeight: "100vh",
   background: "linear-gradient(145deg, #080d0b, #111b15, #050806)",
  padding: "16px",
  fontSize: 14,
}}>
      <div style={{
  maxWidth: 1100,
  margin: "auto",
  width: "100%",
}}>
         <header style={{
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: 30,
}}>
  <div>
    <h1 style={{
      fontSize: 29,
      fontWeight: 1000,
      letterSpacing: 3,
      color: "#d4a72c",
      textShadow: "2px 3px 3px rgba(0,0,0,0.6)",
    }}>
      XHARP
    </h1>
    <p style={{
      color: "#a7b6aa",
      fontSize: 11,
      fontWeight: 600,
      letterSpacing: 2,
      marginTop: 3,
    }}>
      PREMIUM INVESTMENT
    </p>
  </div>

  <button
    onClick={() => setActiveTab("Wallet")}
    style={{
      padding: "13px 22px",
      border: "1px solid #f5d477",
      borderRadius: 14,
      background: "linear-gradient(145deg, #f9df83, #c18b18, #80550b)",
      color: "#211600",
      fontWeight: 900,
      fontSize: 13,
      letterSpacing: 1,
      boxShadow: "0 5px 0 #684508, 0 8px 15px rgba(0,0,0,0.35)",
      cursor: "pointer",
    }}
  >
    + DEPOSIT
  </button>
</header>
        
            
{activeTab === "Overview" ? (
  <section>
    {/* WELCOME PANEL */}
    <div style={{
      padding: "26px 22px",
      borderRadius: 22,
      marginBottom: 22,
      background: "linear-gradient(135deg, #17251b, #0b110d 65%, #26351f)",
      border: "1px solid rgba(212,167,44,0.45)",
      boxShadow: "0 12px 30px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.08)",
    }}>
      <p style={{
        color: "#c9a646",
        fontSize: 11,
        fontWeight: 800,
        letterSpacing: 3,
        marginBottom: 10,
      }}>
        YOUR INVESTMENT PORTFOLIO
      </p>

      <h2 style={{
        color: "#f5e4a6",
        fontSize: 25,
        fontWeight: 900,
        letterSpacing: 0.5,
        textShadow: "0 3px 8px rgba(0,0,0,0.6)",
      }}>
        Welcome, {name}
      </h2>

      <p style={{
        color: "#a9b7aa",
        fontSize: 13,
        marginTop: 9,
      }}>
        Your XHARP investment journey starts here.
      </p>

      <button
        onClick={() => setActiveTab("Packages")}
        style={{
          marginTop: 20,
          padding: "12px 20px",
          borderRadius: 12,
          border: "1px solid #f3d77c",
          background: "linear-gradient(145deg, #f9e49a, #c18b18, #80550b)",
          color: "#171006",
          fontWeight: 900,
          fontSize: 12,
          letterSpacing: 1,
          boxShadow: "0 5px 0 #654407, 0 8px 15px rgba(0,0,0,0.3)",
          cursor: "pointer",
        }}
      >
        EXPLORE INVESTMENTS →
      </button>
    </div>

    {/* FINANCIAL SUMMARY */}
    <div style={{
      display: "grid",
      gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
      gap: 13,
    }}>
      {[
        {
          title: "WALLET BALANCE",
          value: `GH₵ ${(Number(purchaseBalance || 0) + Number(withdrawableBalance || 0)).toFixed(2)}`,
          icon: "💰",
          color: "#e7c45f",
        },
        {
          title: "ACTIVE INVESTMENTS",
          value: String(investmentsList.filter(i => i.status === "active").length),
          icon: "📈",
          color: "#55d69a",
        },
        {
          title: "MATURED RETURNS",
          value: `GH₵ ${investmentsList.filter(i => i.status === "matured").reduce((sum, i) => sum + Number(i.total_returns || 0), 0).toFixed(2)}`,
          icon: "🏆",
          color: "#e7c45f",
        },
        {
          title: "REFERRAL EARNINGS",
          value: `GH₵ ${referralsList.filter(r => r.status === "paid").reduce((sum, r) => sum + Number(r.commission_amount || 0), 0).toFixed(2)}`,
          icon: "🤝",
          color: "#55d69a",
        },
      ].map((item) => (
        <div key={item.title} style={{
          padding: "18px 14px",
          minWidth: 0,
          borderRadius: 17,
          background: "linear-gradient(145deg, #1b2820, #0d1510)",
          border: "1px solid rgba(212,167,44,0.25)",
          boxShadow: "0 7px 16px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.06)",
        }}>
          <div style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 5,
          }}>
            <span style={{ fontSize: 21 }}>{item.icon}</span>
            <span style={{
              color: "#78877b",
              fontSize: 9,
              fontWeight: 800,
              letterSpacing: 0.6,
              textAlign: "right",
            }}>
              {item.title}
            </span>
          </div>

          <h3 style={{
            color: item.color,
            fontSize: 18,
            fontWeight: 900,
            marginTop: 16,
            overflowWrap: "anywhere",
            textShadow: "0 2px 5px rgba(0,0,0,0.5)",
          }}>
            {item.value}
          </h3>
        </div>
      ))}
    </div>

    {/* QUICK ACTIONS */}
    <div style={{
      marginTop: 23,
      padding: 19,
      borderRadius: 18,
      background: "linear-gradient(145deg, #19251c, #0c120e)",
      border: "1px solid rgba(212,167,44,0.25)",
      boxShadow: "0 8px 20px rgba(0,0,0,0.3)",
    }}>
      <h3 style={{
        color: "#e8d18a",
        fontSize: 15,
        fontWeight: 900,
        letterSpacing: 1,
        marginBottom: 15,
      }}>
        QUICK ACTIONS
      </h3>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
        gap: 11,
      }}>
        {[
          ["＋ Deposit Funds", "Wallet"],
          ["↗ Investments", "Investments"],
          ["◇ Investment Packages", "Packages"],
          ["♧ Referrals", "Referrals"],
        ].map(([label, tab]) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: "15px 8px",
              borderRadius: 12,
              border: "1px solid rgba(212,167,44,0.35)",
              background: "linear-gradient(145deg, #26372a, #111b14)",
              color: "#e8d18a",
              fontSize: 11,
              fontWeight: 800,
              boxShadow: "0 4px 0 #080d09, 0 6px 12px rgba(0,0,0,0.3)",
              cursor: "pointer",
            }}
          >
            {label}
          </button>
        ))}
      </div>
    </div>

    {/* RECENT ACTIVITY */}
    <div style={{
      marginTop: 23,
      padding: 19,
      borderRadius: 18,
      background: "linear-gradient(145deg, #19251c, #0c120e)",
      border: "1px solid rgba(212,167,44,0.25)",
      boxShadow: "0 8px 20px rgba(0,0,0,0.3)",
    }}>
      <h3 style={{
        color: "#e8d18a",
        fontSize: 15,
        fontWeight: 900,
        letterSpacing: 1,
      }}>
        RECENT ACTIVITY
      </h3>

      {transactionsList.length === 0 ? (
        <p style={{
          color: "#8c9b8e",
          marginTop: 15,
          fontSize: 13,
        }}>
          No transactions yet. Your activities will appear here.
        </p>
      ) : (
        <div style={{
          display: "grid",
          gap: 11,
          marginTop: 16,
        }}>
          {transactionsList.map((transaction) => (
            <div key={transaction.id} style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 10,
              padding: 13,
              borderRadius: 12,
              background: "rgba(255,255,255,0.035)",
              border: "1px solid rgba(255,255,255,0.07)",
            }}>
              <div style={{ minWidth: 0 }}>
                <strong style={{
                  color: "#e5e9e5",
                  fontSize: 12,
                }}>
                  {transaction.description || transaction.transaction_type}
                </strong>

                <p style={{
                  color: "#819084",
                  fontSize: 10,
                  marginTop: 5,
                }}>
                  {new Date(transaction.created_at).toLocaleString()}
                </p>
              </div>

              <strong style={{
                color: transaction.direction === "debit" ? "#ff8585" : "#62d69c",
                fontSize: 13,
                whiteSpace: "nowrap",
              }}>
                {transaction.direction === "debit" ? "−" : "+"} GH₵ {Number(transaction.amount || 0).toFixed(2)}
              </strong>
            </div>
          ))}
        </div>
      )}
    </div>
  </section>
) : activeTab === "Packages" || activeTab === "Investments" ? (
  <section>
 
{activeTab === "Investments" && (
  <>
    <div style={{
      padding: 21,
      borderRadius: 18,
      marginBottom: 23,
      background: "linear-gradient(135deg, #1c3021, #0b120e)",
      border: "1px solid rgba(212,167,44,0.4)",
      boxShadow: "0 9px 22px rgba(0,0,0,0.35)",
    }}>
      <p style={{
        color: "#c9a646",
        fontSize: 10,
        fontWeight: 900,
        letterSpacing: 2,
      }}>
        YOUR PORTFOLIO
      </p>
      <h2 style={{
        color: "#f3e3ad",
        fontSize: 23,
        fontWeight: 900,
        marginTop: 8,
      }}>
        My Investments
      </h2>
      <p style={{
        color: "#a7b6aa",
        fontSize: 12,
        marginTop: 7,
      }}>
        Monitor your active investments and matured payouts.
      </p>
    </div>

    <h3 style={{
      color: "#e7ce83",
      fontSize: 16,
      fontWeight: 900,
      marginBottom: 15,
    }}>
      ACTIVE INVESTMENTS
    </h3>

    {investmentsList.filter(i => i.status === "active").length === 0 ? (
      <div style={{
        padding: 24,
        borderRadius: 16,
        background: "#121b15",
        border: "1px solid rgba(212,167,44,0.2)",
        color: "#a7b6aa",
        textAlign: "center",
        marginBottom: 30,
      }}>
        You have no active investments yet.
      </div>
    ) : (
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
        gap: 17,
        marginBottom: 30,
      }}>
        {investmentsList
          .filter(i => i.status === "active")
          .map(investment => {
            const principal = Number(investment.principal || 0);
            const hourlyRate = Number(investment.hourly_rate || 0.015);
            const totalHours = Number(investment.duration_hours || 4320);

            const startTime = new Date(investment.start_date).getTime();

            const elapsedHours = Math.min(
              totalHours,
              Math.max(0, Math.floor(
                (Date.now() - startTime) / 3600000
              ))
            );

            const remainingHours = Math.max(0, totalHours - elapsedHours);

            const progress = totalHours > 0
              ? (elapsedHours / totalHours) * 100
              : 0;

            const projectedReturn = Number(investment.total_returns || 0);
            const totalPayout = Number(
              investment.total_payout || principal + projectedReturn
            );

            const earnedSoFar = principal * hourlyRate * elapsedHours;

            return (
              <div key={investment.id} style={{
                padding: 19,
                borderRadius: 18,
                background: "linear-gradient(145deg, #1b2a20, #0b120e)",
                border: "1px solid rgba(212,167,44,0.35)",
                boxShadow: "0 9px 20px rgba(0,0,0,0.35)",
              }}>
                <div style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 8,
                  marginBottom: 18,
                }}>
                  <h4 style={{
                    color: "#f0dfa8",
                    fontSize: 17,
                    fontWeight: 900,
                  }}>
                    {investment.package_name}
                  </h4>

                  <span style={{
                    padding: "6px 10px",
                    borderRadius: 20,
                    background: "#16452d",
                    color: "#6ce0a3",
                    fontSize: 9,
                    fontWeight: 900,
                  }}>
                    ACTIVE
                  </span>
                </div>

                <div style={{
                  padding: 15,
                  borderRadius: 13,
                  background: "linear-gradient(145deg, #263a2a, #111b14)",
                  border: "1px solid rgba(212,167,44,0.2)",
                }}>
                  <p style={{
                    color: "#9aaa9c",
                    fontSize: 10,
                    fontWeight: 800,
                  }}>
                    INVESTED CAPITAL
                  </p>
                  <h2 style={{
                    color: "#f0d477",
                    fontSize: 23,
                    fontWeight: 900,
                    marginTop: 6,
                  }}>
                    GH₵ {principal.toFixed(2)}
                  </h2>
                </div>

                <div style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 10,
                  marginTop: 12,
                }}>
                  <div style={{
                    padding: 12,
                    borderRadius: 12,
                    background: "rgba(255,255,255,0.04)",
                  }}>
                    <p style={{ color: "#91a093", fontSize: 9 }}>
                      HOURLY RETURN
                    </p>
                    <strong style={{
                      color: "#65d99b",
                      fontSize: 14,
                      display: "block",
                      marginTop: 6,
                    }}>
                      GH₵ {(principal * hourlyRate).toFixed(2)}
                    </strong>
                  </div>

                  <div style={{
                    padding: 12,
                    borderRadius: 12,
                    background: "rgba(255,255,255,0.04)",
                  }}>
                    <p style={{ color: "#91a093", fontSize: 9 }}>
                      PROJECTED RETURN
                    </p>
                    <strong style={{
                      color: "#e8ce7c",
                      fontSize: 14,
                      display: "block",
                      marginTop: 6,
                    }}>
                      GH₵ {projectedReturn.toFixed(2)}
                    </strong>
                  </div>

                  <div style={{
                    padding: 12,
                    borderRadius: 12,
                    background: "rgba(255,255,255,0.04)",
                  }}>
                    <p style={{ color: "#91a093", fontSize: 9 }}>
                      ACCRUED RETURN*
                    </p>
                    <strong style={{
                      color: "#65d99b",
                      fontSize: 14,
                      display: "block",
                      marginTop: 6,
                    }}>
                      GH₵ {earnedSoFar.toFixed(2)}
                    </strong>
                  </div>

                  <div style={{
                    padding: 12,
                    borderRadius: 12,
                    background: "rgba(255,255,255,0.04)",
                  }}>
                    <p style={{ color: "#91a093", fontSize: 9 }}>
                      TOTAL AT MATURITY
                    </p>
                    <strong style={{
                      color: "#e8ce7c",
                      fontSize: 14,
                      display: "block",
                      marginTop: 6,
                    }}>
                      GH₵ {totalPayout.toFixed(2)}
                    </strong>
                  </div>
                </div>

                <div style={{ marginTop: 20 }}>
                  <div style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: 9,
                  }}>
                    <strong style={{
                      color: "#d9d4bf",
                      fontSize: 11,
                    }}>
                      INVESTMENT PROGRESS
                    </strong>
                    <strong style={{
                      color: "#e8ce7c",
                      fontSize: 12,
                    }}>
                      {progress.toFixed(1)}%
                    </strong>
                  </div>

                  <div style={{
                    height: 10,
                    borderRadius: 20,
                    background: "#28352b",
                    overflow: "hidden",
                  }}>
                    <div style={{
                      width: `${progress}%`,
                      height: "100%",
                      background: "linear-gradient(90deg, #16834c, #e2bd52)",
                      borderRadius: 20,
                    }} />
                  </div>
                </div>

                <div style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 10,
                  marginTop: 17,
                }}>
                  <div>
                    <p style={{ color: "#89988b", fontSize: 9 }}>
                      ELAPSED
                    </p>
                    <strong style={{ color: "#e4dfca", fontSize: 12 }}>
                      {elapsedHours} hours
                    </strong>
                  </div>

                  <div style={{ textAlign: "right" }}>
                    <p style={{ color: "#89988b", fontSize: 9 }}>
                      TIME REMAINING
                    </p>
                    <strong style={{ color: "#e4dfca", fontSize: 12 }}>
                      {Math.floor(remainingHours / 24)}d {remainingHours % 24}h
                    </strong>
                  </div>
                </div>

                <div style={{
                  marginTop: 16,
                  paddingTop: 13,
                  borderTop: "1px solid rgba(255,255,255,0.08)",
                }}>
                  <p style={{ color: "#89988b", fontSize: 10 }}>
                    MATURITY DATE
                  </p>
                  <strong style={{
                    color: "#e8ce7c",
                    fontSize: 13,
                    display: "block",
                    marginTop: 5,
                  }}>
                    {new Date(investment.maturity_date).toLocaleString()}
                  </strong>
                </div>

                <p style={{
                  color: "#849286",
                  fontSize: 9,
                  marginTop: 12,
                  lineHeight: 1.5,
                }}>
                  *Accrued return is an estimate, not a wallet credit.
                  Capital and return are scheduled for payout at maturity.
                </p>
              </div>
            );
          })}
      </div>
    )}

    <h3 style={{
      color: "#e7ce83",
      fontSize: 16,
      fontWeight: 900,
      marginBottom: 15,
    }}>
      MATURED INVESTMENTS
    </h3>

    {investmentsList.filter(i => i.status === "matured").length === 0 ? (
      <div style={{
        padding: 22,
        borderRadius: 16,
        background: "#121b15",
        border: "1px solid rgba(212,167,44,0.2)",
        color: "#a7b6aa",
        textAlign: "center",
      }}>
        No matured investments yet.
      </div>
    ) : (
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(245px, 1fr))",
        gap: 15,
      }}>
        {investmentsList
          .filter(i => i.status === "matured")
          .map(investment => (
            <div key={investment.id} style={{
              padding: 19,
              borderRadius: 17,
              background: "linear-gradient(145deg, #203326, #0c140e)",
              border: "1px solid rgba(212,167,44,0.4)",
              boxShadow: "0 8px 18px rgba(0,0,0,0.3)",
            }}>
              <span style={{
                color: "#65d99b",
                fontSize: 10,
                fontWeight: 900,
                letterSpacing: 1,
              }}>
                ✓ MATURITY COMPLETED
              </span>

              <h4 style={{
                color: "#f0dfa8",
                fontSize: 18,
                fontWeight: 900,
                marginTop: 12,
              }}>
                {investment.package_name}
              </h4>

              <p style={{
                color: "#9aaa9c",
                fontSize: 11,
                marginTop: 15,
              }}>
                Original investment
              </p>
              <strong style={{ color: "#e8ce7c", fontSize: 16 }}>
                GH₵ {Number(investment.principal).toFixed(2)}
              </strong>

              <p style={{
                color: "#9aaa9c",
                fontSize: 11,
                marginTop: 13,
              }}>
                Total investment return
              </p>
              <strong style={{ color: "#65d99b", fontSize: 16 }}>
                GH₵ {Number(investment.total_returns).toFixed(2)}
              </strong>

              <div style={{
                marginTop: 15,
                padding: 13,
                borderRadius: 12,
                background: "rgba(212,167,44,0.09)",
              }}>
                <p style={{ color: "#9aaa9c", fontSize: 10 }}>
                  TOTAL PAYOUT
                </p>
                <strong style={{
                  color: "#f0d477",
                  fontSize: 21,
                  display: "block",
                  marginTop: 5,
                }}>
                  GH₵ {Number(investment.total_payout || 0).toFixed(2)}
                </strong>
              </div>

              <p style={{
                color: "#89988b",
                fontSize: 10,
                marginTop: 13,
              }}>
                Completed: {investment.paid_at
                  ? new Date(investment.paid_at).toLocaleString()
                  : new Date(investment.maturity_date).toLocaleString()}
              </p>
            </div>
          ))}
      </div>
    )}
  </>
)}

 
{activeTab === "Packages" && (
  <>
    <div style={{
      marginBottom: 22,
      padding: "20px",
      borderRadius: 18,
      background: "linear-gradient(135deg, #19291d, #0b120d)",
      border: "1px solid rgba(212,167,44,0.35)",
      boxShadow: "0 8px 20px rgba(0,0,0,0.3)",
    }}>
      <p style={{
        color: "#c9a646",
        fontSize: 10,
        fontWeight: 900,
        letterSpacing: 3,
      }}>
        BUILD YOUR PORTFOLIO
      </p>

      <h2 style={{
        color: "#f5e4a6",
        fontSize: 23,
        fontWeight: 900,
        marginTop: 8,
      }}>
        Investment Packages
      </h2>

      <p style={{
        color: "#a7b6aa",
        fontSize: 12,
        marginTop: 7,
        lineHeight: 1.6,
      }}>
        Explore available XHARP investment opportunities.
        Select a package to get started.
      </p>
    </div>

    {purchaseMessage && (
      <div style={{
        padding: 14,
        marginBottom: 18,
        borderRadius: 12,
        background: "#18291d",
        border: "1px solid #b9973d",
        color: "#f1d982",
        fontSize: 13,
        fontWeight: 700,
      }}>
        {purchaseMessage}
      </div>
    )}

    {packagesList.length === 0 ? (
      <div style={{
        padding: 25,
        textAlign: "center",
        borderRadius: 16,
        background: "#121b15",
        border: "1px solid rgba(212,167,44,0.2)",
        color: "#a7b6aa",
      }}>
        No investment packages are currently available.
      </div>
    ) : (
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(245px, 1fr))",
        gap: 18,
      }}>
        {packagesList.map((pkg) => (
          <div key={pkg.id} style={{
            overflow: "hidden",
            borderRadius: 19,
            background: "linear-gradient(145deg, #1c2b20, #0b120e)",
            border: "1px solid rgba(212,167,44,0.4)",
            boxShadow: "0 10px 22px rgba(0,0,0,0.38), inset 0 1px 0 rgba(255,255,255,0.06)",
          }}>
            {pkg.image_url ? (
              <img
                src={pkg.image_url}
                alt={pkg.package_name}
                style={{
                  width: "100%",
                  height: 190,
                  objectFit: "cover",
                  display: "block",
                  borderBottom: "2px solid #a77b20",
                }}
              />
            ) : (
              <div style={{
                height: 170,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "radial-gradient(circle, #293c2b, #101812)",
                color: "#d4b75e",
                fontSize: 38,
              }}>
                ◈
              </div>
            )}

            <div style={{ padding: 19 }}>
              <div style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 8,
              }}>
                <span style={{
                  color: "#d5b75c",
                  fontSize: 9,
                  fontWeight: 900,
                  letterSpacing: 2,
                }}>
                  XHARP PACKAGE
                </span>

                <span style={{
                  padding: "5px 9px",
                  borderRadius: 20,
                  background: "#173b27",
                  color: "#65d99b",
                  fontSize: 9,
                  fontWeight: 900,
                }}>
                  AVAILABLE
                </span>
              </div>

              <h3 style={{
                color: "#f3e3ad",
                fontSize: 20,
                fontWeight: 900,
                marginTop: 13,
              }}>
                {pkg.package_name}
              </h3>

              <p style={{
                color: "#a7b6aa",
                fontSize: 12,
                lineHeight: 1.7,
                marginTop: 9,
                minHeight: 40,
              }}>
                {pkg.description || "Premium XHARP investment package."}
              </p>

              <div style={{
                marginTop: 17,
                padding: 15,
                borderRadius: 13,
                background: "linear-gradient(145deg, #263a2a, #111b14)",
                border: "1px solid rgba(212,167,44,0.25)",
              }}>
                <p style={{
                  color: "#a7b6aa",
                  fontSize: 10,
                  fontWeight: 800,
                  letterSpacing: 1,
                }}>
                  INVESTMENT AMOUNT
                </p>

                <h2 style={{
                  color: "#f0d477",
                  fontSize: 26,
                  fontWeight: 900,
                  marginTop: 6,
                  textShadow: "0 2px 8px rgba(0,0,0,0.5)",
                }}>
                  GH₵ {Number(pkg.amount).toFixed(2)}
                </h2>
              </div>

              <div style={{
                display: "flex",
                justifyContent: "space-between",
                marginTop: 15,
                paddingBottom: 14,
                borderBottom: "1px solid rgba(255,255,255,0.08)",
              }}>
                <span style={{ color: "#89988b", fontSize: 11 }}>
                  Investment period
                </span>

                <strong style={{ color: "#e6d49a", fontSize: 12 }}>
                  180 Days
                </strong>
              </div>

              <div style={{
                display: "flex",
                justifyContent: "space-between",
                marginTop: 12,
              }}>
                <span style={{ color: "#89988b", fontSize: 11 }}>
                  Hourly rate
                </span>

                <strong style={{ color: "#62d69c", fontSize: 12 }}>
                  1.5%
                </strong>
              </div>

              <button
                onClick={() => purchasePackage(pkg.id)}
                disabled={purchaseLoading}
                style={{
                  width: "100%",
                  marginTop: 21,
                  padding: "15px 12px",
                  background: purchaseLoading
                    ? "#555d52"
                    : "linear-gradient(145deg, #f9e49a, #c18b18, #80550b)",
                  color: "#171006",
                  border: "1px solid #f3d77c",
                  borderRadius: 12,
                  fontWeight: 900,
                  fontSize: 12,
                  letterSpacing: 1,
                  boxShadow: purchaseLoading
                    ? "none"
                    : "0 5px 0 #654407, 0 8px 13px rgba(0,0,0,0.35)",
                  cursor: purchaseLoading ? "not-allowed" : "pointer",
                }}
              >
                {purchaseLoading && purchasingPackageId === pkg.id
                  ? "PROCESSING..."
                  : "INVEST NOW  →"}
              </button>
            </div>
          </div>
        ))}
      </div>
    )}
  </>
)}
</section>
 
) : activeTab === "Wallet" ? (
  <section style={{
    display: "grid",
    gap: 20,
  }}>

    {/* Wallet balance */}
    <div style={{
      padding: 25,
      borderRadius: 20,
      background: "linear-gradient(145deg, #263c2b, #080d0a)",
      border: "1px solid rgba(212,175,55,0.4)",
      boxShadow: "0 12px 30px rgba(0,0,0,0.4)",
      color: "white",
    }}>
      <p style={{
        color: "#d4af37",
        fontSize: 11,
        fontWeight: 900,
        letterSpacing: 2,
      }}>
        XHARP WALLET
      </p>

      <p style={{
        color: "#b9c6ba",
        fontSize: 13,
        marginTop: 20,
      }}>
        Available Wallet Balance
      </p>

      <h2 style={{
        color: "#f2d477",
        fontSize: 34,
        fontWeight: 900,
        marginTop: 8,
      }}>
        GH₵ {purchaseBalance.toFixed(2)}
      </h2>

      <p style={{
        color: "#a7b5a9",
        fontSize: 12,
        marginTop: 12,
      }}>
        Your available funds for investments and eligible withdrawals.
      </p>
    </div>

    {/* Deposit card */}
    <div style={{
      padding: 22,
      borderRadius: 18,
      background: "linear-gradient(145deg, #17251b, #0b100d)",
      border: "1px solid rgba(212,175,55,0.25)",
      boxShadow: "0 8px 22px rgba(0,0,0,0.3)",
    }}>
      <h3 style={{
        color: "#f2d477",
        fontSize: 19,
        fontWeight: 900,
      }}>
        ＋ Add Money
      </h3>

      <p style={{
        color: "#aab7ac",
        fontSize: 12,
        marginTop: 8,
        lineHeight: 1.6,
      }}>
        Enter the amount you have paid and submit your payment details for admin verification.
      </p>

      <label style={{
        display: "block",
        color: "#d7dfd7",
        fontSize: 12,
        fontWeight: 700,
        marginTop: 20,
        marginBottom: 8,
      }}>
        Deposit Amount (GH₵)
      </label>

      <input
        type="number"
        min="1"
        step="0.01"
        value={depositAmount}
        onChange={(e) => setDepositAmount(e.target.value)}
        placeholder="Enter amount"
        style={{
          width: "100%",
          padding: 14,
          boxSizing: "border-box",
          background: "#101a13",
          color: "white",
          border: "1px solid #536b56",
          borderRadius: 10,
          fontSize: 15,
          outline: "none",
        }}
      /><label style={{
  display: "block",
  color: "#d7dfd7",
  fontSize: 12,
  fontWeight: 700,
  marginTop: 16,
  marginBottom: 8,
}}>
  Payment Reference
</label>

<input
  type="text"
  value={paymentReference}
  onChange={(e) => setPaymentReference(e.target.value)}
  placeholder="Enter your payment reference"
  style={{
    width: "100%",
    padding: 14,
    boxSizing: "border-box",
    background: "#101a13",
    color: "white",
    border: "1px solid #536b56",
    borderRadius: 10,
    fontSize: 15,
    outline: "none",
  }}
/>
            
<button
   onClick={async () => {
  if (Number(depositAmount) <= 0) {
    alert("Enter a valid deposit amount.");
    return;
  }

  if (!paymentReference.trim()) {
    alert("Enter your payment reference.");
    return;
  }

  setDepositLoading(true);
  setDepositMessage("");

  const { data, error } = await supabase.rpc(
    "submit_xharp_deposit",
    {
      p_amount: Number(depositAmount),
      p_reference: paymentReference.trim(),
    }
  );

  setDepositLoading(false);

  if (error) {
    setDepositMessage(error.message);
    return;
  }

  setDepositMessage("Deposit request submitted successfully. Awaiting admin verification.");
  setDepositAmount("");
  setPaymentReference("");
}}
disabled={depositLoading || Number(depositAmount) <= 0 || !paymentReference.trim()}
  style={{
    width: "100%",
    marginTop: 16,
    padding: 15,
    background: "linear-gradient(145deg, #f5d979, #b88620)",
    color: "#17130a",
    border: "1px solid #ffe9a3",
    borderRadius: 11,
    fontSize: 13,
    fontWeight: 900,
    letterSpacing: 1,
    cursor: openingPayment ? "wait" : "pointer",
    boxShadow: "0 5px 0 #765315, 0 8px 15px rgba(0,0,0,0.3)",
  }}
>
  {openingPayment ? "⏳ OPENING PAYMENT..." : "＋ ADD MONEY"}
</button>

      {depositMessage && (
        <p style={{
          marginTop: 13,
          color: "#f2d477",
          fontSize: 13,
        }}>
          {depositMessage}
        </p>
      )}
    </div>

    {/* Withdrawal card */}
    <div style={{
      padding: 22,
      borderRadius: 18,
      background: "linear-gradient(145deg, #17251b, #0b100d)",
      border: "1px solid rgba(212,175,55,0.25)",
      boxShadow: "0 8px 22px rgba(0,0,0,0.3)",
    }}>
      <h3 style={{
        color: "#f2d477",
        fontSize: 19,
        fontWeight: 900,
      }}>
        Withdraw Funds
      </h3>

      <p style={{
        color: "#aab7ac",
        fontSize: 12,
        marginTop: 8,
        lineHeight: 1.6,
      }}>
        Minimum withdrawal: GH₵50. The applicable withdrawal fee is calculated using the current platform settings.
      </p>

      <label style={{
        display: "block",
        color: "#d7dfd7",
        fontSize: 12,
        fontWeight: 700,
        marginTop: 20,
        marginBottom: 8,
      }}>
        Withdrawal Amount (GH₵)
      </label>

      <input
        type="number"
        min="50"
        step="0.01"
        value={withdrawalAmount}
        onChange={(e) => setWithdrawalAmount(e.target.value)}
        placeholder="Minimum GH₵50"
        style={{
          display: "block",
          width: "100%",
          padding: 14,
          boxSizing: "border-box",
          background: "#101a13",
          color: "white",
          border: "1px solid #536b56",
          borderRadius: 10,
          fontSize: 15,
        }}
      />

      <label style={{
        display: "block",
        color: "#d7dfd7",
        fontSize: 12,
        fontWeight: 700,
        marginTop: 18,
        marginBottom: 8,
      }}>
        Payment Method
      </label>

      <select
        value={paymentMethod}
        onChange={(e) => setPaymentMethod(e.target.value)}
        style={{
          display: "block",
          width: "100%",
          padding: 14,
          background: "#101a13",
          color: "white",
          border: "1px solid #536b56",
          borderRadius: 10,
        }}
      >
        <option value="Mobile Money">Mobile Money</option>
        <option value="Bank">Bank Transfer</option>
      </select>

      {paymentMethod === "Mobile Money" ? (
        <>
          <label style={{
            display: "block",
            color: "#d7dfd7",
            fontSize: 12,
            fontWeight: 700,
            marginTop: 18,
            marginBottom: 8,
          }}>
            Mobile Network
          </label>

          <select
            value={mobileNetwork}
            onChange={(e) => setMobileNetwork(e.target.value)}
            style={{
              display: "block",
              width: "100%",
              padding: 14,
              background: "#101a13",
              color: "white",
              border: "1px solid #536b56",
              borderRadius: 10,
            }}
          >
            <option value="MTN">MTN</option>
            <option value="Telecel">Telecel</option>
            <option value="AT">AT</option>
          </select>

          <label style={{
            display: "block",
            color: "#d7dfd7",
            fontSize: 12,
            fontWeight: 700,
            marginTop: 18,
            marginBottom: 8,
          }}>
            Mobile Money Number
          </label>

          <input
            value={paymentDetails}
            onChange={(e) => setPaymentDetails(e.target.value)}
            placeholder="024XXXXXXX"
            style={{
              display: "block",
              width: "100%",
              padding: 14,
              boxSizing: "border-box",
              background: "#101a13",
              color: "white",
              border: "1px solid #536b56",
              borderRadius: 10,
            }}
          />
        </>
      ) : (
        <>
          <label style={{
            display: "block",
            color: "#d7dfd7",
            fontSize: 12,
            fontWeight: 700,
            marginTop: 18,
            marginBottom: 8,
          }}>
            Bank Name
          </label>

          <input
            value={bankName}
            onChange={(e) => setBankName(e.target.value)}
            placeholder="Enter bank name"
            style={{
              display: "block",
              width: "100%",
              padding: 14,
              boxSizing: "border-box",
              background: "#101a13",
              color: "white",
              border: "1px solid #536b56",
              borderRadius: 10,
            }}
          />

          <label style={{
            display: "block",
            color: "#d7dfd7",
            fontSize: 12,
            fontWeight: 700,
            marginTop: 18,
            marginBottom: 8,
          }}>
            Account Number
          </label>

          <input
            value={accountNumber}
            onChange={(e) => setAccountNumber(e.target.value)}
            placeholder="Enter account number"
            style={{
              display: "block",
              width: "100%",
              padding: 14,
              boxSizing: "border-box",
              background: "#101a13",
              color: "white",
              border: "1px solid #536b56",
              borderRadius: 10,
            }}
          />
        </>
      )}

      <label style={{
        display: "block",
        color: "#d7dfd7",
        fontSize: 12,
        fontWeight: 700,
        marginTop: 18,
        marginBottom: 8,
      }}>
        Account Name
      </label>

      <input
        value={accountName}
        onChange={(e) => setAccountName(e.target.value)}
        placeholder="Enter account holder's name"
        style={{
          display: "block",
          width: "100%",
          padding: 14,
          boxSizing: "border-box",
          background: "#101a13",
          color: "white",
          border: "1px solid #536b56",
          borderRadius: 10,
        }}
      />

      <button
        onClick={submitWithdrawal}
        disabled={withdrawalLoading}
        style={{
          width: "100%",
          padding: 15,
          marginTop: 22,
          background: "linear-gradient(145deg, #f5d979, #b88620)",
          color: "#17130a",
          border: "1px solid #ffe9a3",
          borderRadius: 11,
          fontWeight: 900,
          fontSize: 13,
          letterSpacing: 1,
          cursor: withdrawalLoading ? "not-allowed" : "pointer",
          boxShadow: "0 5px 0 #765315, 0 8px 15px rgba(0,0,0,0.3)",
        }}
      >
        {withdrawalLoading ? "SUBMITTING..." : "SUBMIT WITHDRAWAL"}
      </button>

      {withdrawalMessage && (
        <p style={{
          marginTop: 14,
          color: "#f2d477",
          fontSize: 13,
          fontWeight: 600,
        }}>
          {withdrawalMessage}
        </p>
      )}
    </div>

    {/* Withdrawal history */}
    <div style={{
      padding: 20,
      borderRadius: 18,
      background: "linear-gradient(145deg, #17231a, #0a0f0b)",
      border: "1px solid rgba(212,175,55,0.2)",
      boxShadow: "0 8px 22px rgba(0,0,0,0.3)",
    }}>
      <h3 style={{
        color: "#f2d477",
        fontSize: 18,
        fontWeight: 900,
        marginBottom: 16,
      }}>
        Withdrawal History
      </h3>

      {withdrawalHistory.length === 0 ? (
        <p style={{ color: "#aab7ac", fontSize: 13 }}>
          You have not made any withdrawal requests yet.
        </p>
      ) : (
        <div style={{
          display: "grid",
          gap: 12,
        }}>
          {withdrawalHistory.map((item) => (
            <div key={item.id} style={{
              padding: 15,
              borderRadius: 12,
              background: "#101a13",
              border: "1px solid rgba(255,255,255,0.07)",
            }}>
              <div style={{
                display: "flex",
                justifyContent: "space-between",
                gap: 10,
                flexWrap: "wrap",
              }}>
                <strong style={{
                  color: "#f1e5bd",
                  fontSize: 13,
                }}>
                  GH₵{Number(item.requested_amount).toFixed(2)}
                </strong>

                <span style={{
                  color: item.status === "paid"
                    ? "#4ade80"
                    : item.status === "rejected"
                    ? "#f87171"
                    : "#fbbf24",
                  fontSize: 11,
                  fontWeight: 900,
                }}>
                  {item.status.toUpperCase()}
                </span>
              </div>

              <p style={{
                color: "#9ca99d",
                fontSize: 11,
                marginTop: 9,
              }}>
                {new Date(item.created_at).toLocaleDateString()}
              </p>

              <div style={{
                display: "grid",
                gap: 7,
                marginTop: 12,
                fontSize: 12,
              }}>
                <p style={{ color: "#b8c4b9" }}>
                  Fee: GH₵{Number(item.fee_amount).toFixed(2)}
                </p>

                <p style={{ color: "#4ade80" }}>
                  You receive: GH₵{Number(item.net_amount).toFixed(2)}
                </p>

                <p style={{ color: "#b8c4b9" }}>
                  Method: {item.payment_method}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
   <button
  onClick={async () => {
    await supabase.auth.signOut();
    router.replace("/login");
  }}
  style={{
    justifySelf: "end",
    padding: "9px 16px",
    background: "linear-gradient(145deg, #351818, #180b0b)",
    color: "#fca5a5",
    border: "1px solid rgba(248,113,113,0.35)",
    borderRadius: 9,
    fontSize: 11,
    fontWeight: 800,
    letterSpacing: 1,
    cursor: "pointer",
    boxShadow: "0 3px 0 #100606",
  }}
>
  ↪ LOGOUT
</button>

  </section>
 
) : activeTab === "Referrals" ? (
  <section style={{
    display: "grid",
    gap: 20,
  }}>

    {/* Premium referral card */}
    <div style={{
      background: "linear-gradient(145deg, #17271d, #080d0a)",
      padding: 25,
      borderRadius: 20,
      border: "1px solid rgba(212,175,55,0.45)",
      boxShadow: "0 12px 30px rgba(0,0,0,0.4), inset 0 1px 1px rgba(255,255,255,0.08)",
      color: "#fff",
    }}>
      <p style={{
        color: "#d4af37",
        fontSize: 11,
        fontWeight: 800,
        letterSpacing: 2,
      }}>
        XHARP REWARDS
      </p>

      <h3 style={{
        fontSize: 24,
        fontWeight: 900,
        marginTop: 10,
      }}>
        Invite & Earn
      </h3>

      <p style={{
        color: "#cbd5c5",
        fontSize: 13,
        marginTop: 9,
        lineHeight: 1.7,
      }}>
        Earn 20% commission when someone you refer makes their first successful investment.
      </p>

      <div style={{
        marginTop: 24,
        padding: 17,
        borderRadius: 14,
        background: "linear-gradient(135deg, #263b2b, #111b14)",
        border: "1px solid rgba(212,175,55,0.3)",
      }}>
        <p style={{
          color: "#c4b477",
          fontSize: 11,
          letterSpacing: 1.5,
        }}>
          YOUR REFERRAL CODE
        </p>

        <h2 style={{
          color: "#f2d477",
          fontSize: 27,
          fontWeight: 900,
          letterSpacing: 3,
          marginTop: 8,
        }}>
          {referralCode || "Loading..."}
        </h2>

        <button
          onClick={() => {
            const link =
              `${window.location.origin}/register?ref=${encodeURIComponent(referralCode)}`;

            navigator.clipboard.writeText(link)
              .then(() => alert("Referral link copied!"))
              .catch(() => alert("Unable to copy referral link."));
          }}
          disabled={!referralCode}
          style={{
            marginTop: 18,
            width: "100%",
            padding: "14px",
            background: "linear-gradient(145deg, #f5d979, #b88620)",
            color: "#17130a",
            border: "1px solid #ffe9a3",
            borderRadius: 11,
            fontWeight: 900,
            fontSize: 12,
            letterSpacing: 1,
            cursor: "pointer",
            boxShadow: "0 5px 0 #765315, 0 9px 18px rgba(0,0,0,0.4)",
          }}
        >
          COPY REFERRAL LINK
        </button>
      </div>
    </div>

    {/* Referral statistics */}
    <div style={{
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(135px, 1fr))",
      gap: 12,
    }}>
      {[
        {
          label: "TOTAL REFERRALS",
          value: referralsList.length,
          color: "#f2d477",
        },
        {
          label: "PENDING",
          value: referralsList.filter(r => r.status === "pending").length,
          color: "#e9a83e",
        },
        {
          label: "TOTAL EARNED",
          value: `GH₵ ${referralsList
            .filter(r => r.status === "paid")
            .reduce((sum, r) => sum + Number(r.commission_amount || 0), 0)
            .toFixed(2)}`,
          color: "#4ade80",
        },
      ].map((item, index) => (
        <div key={index} style={{
          background: "linear-gradient(145deg, #18251c, #0b100d)",
          padding: 17,
          borderRadius: 15,
          border: "1px solid rgba(212,175,55,0.2)",
          boxShadow: "0 7px 18px rgba(0,0,0,0.3)",
        }}>
          <p style={{
            color: "#9ca99d",
            fontSize: 10,
            fontWeight: 800,
            letterSpacing: 1,
          }}>
            {item.label}
          </p>

          <h2 style={{
            color: item.color,
            fontSize: 20,
            fontWeight: 900,
            marginTop: 10,
            overflowWrap: "anywhere",
          }}>
            {item.value}
          </h2>
        </div>
      ))}
    </div>

    {/* Referral history */}
    <div style={{
      background: "linear-gradient(145deg, #17231a, #0a0f0b)",
      padding: 20,
      borderRadius: 18,
      border: "1px solid rgba(212,175,55,0.2)",
      boxShadow: "0 10px 25px rgba(0,0,0,0.3)",
    }}>
      <h3 style={{
        color: "#f2d477",
        fontSize: 18,
        fontWeight: 900,
        marginBottom: 17,
      }}>
        My Referrals
      </h3>

      {referralsList.length === 0 ? (
        <div style={{
          padding: 25,
          textAlign: "center",
          background: "#101a13",
          borderRadius: 13,
          border: "1px dashed rgba(212,175,55,0.25)",
        }}>
          <p style={{ fontSize: 25 }}>🤝</p>
          <p style={{
            color: "#d4af37",
            fontWeight: 800,
            marginTop: 10,
          }}>
            No referrals yet
          </p>
          <p style={{
            color: "#9ca99d",
            fontSize: 12,
            marginTop: 7,
          }}>
            Share your referral link and start earning commissions.
          </p>
        </div>
      ) : (
        <div style={{
          display: "grid",
          gap: 12,
        }}>
          {referralsList.map((referral) => (
            <div key={referral.id} style={{
              padding: 16,
              borderRadius: 13,
              background: "linear-gradient(145deg, #1b2a20, #101812)",
              border: "1px solid rgba(255,255,255,0.07)",
              boxShadow: "0 5px 12px rgba(0,0,0,0.2)",
            }}>
              <div style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 10,
                flexWrap: "wrap",
              }}>
                <strong style={{
                  color: "#f1e5bd",
                  fontSize: 13,
                }}>
                  Referred Investor
                </strong>

                <span style={{
                  padding: "5px 10px",
                  borderRadius: 20,
                  fontSize: 10,
                  fontWeight: 900,
                  color: referral.status === "paid" ? "#4ade80" : "#fbbf24",
                  background: referral.status === "paid"
                    ? "rgba(34,197,94,0.12)"
                    : "rgba(245,158,11,0.12)",
                }}>
                  {referral.status.toUpperCase()}
                </span>
              </div>

              <p style={{
                color: "#9ca99d",
                fontSize: 12,
                marginTop: 12,
              }}>
                Joined: {new Date(referral.created_at).toLocaleDateString()}
              </p>

              <div style={{
                display: "flex",
                justifyContent: "space-between",
                gap: 10,
                marginTop: 12,
                fontSize: 12,
              }}>
                <span style={{ color: "#9ca99d" }}>
                  First investment
                </span>
                <strong style={{ color: "#f1e5bd" }}>
                  GH₵ {Number(referral.first_investment_amount || 0).toFixed(2)}
                </strong>
              </div>

              <div style={{
                display: "flex",
                justifyContent: "space-between",
                gap: 10,
                marginTop: 10,
                fontSize: 12,
              }}>
                <span style={{ color: "#9ca99d" }}>
                  Commission earned
                </span>
                <strong style={{ color: "#4ade80" }}>
                  GH₵ {Number(referral.commission_amount || 0).toFixed(2)}
                </strong>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>

  </section>

) : (
  <section style={{
    background: "white",
    padding: 18,
    borderRadius: 14,
    border: "1px solid #e2e8f0",
    boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
  }}>
    <h3 style={{
      fontSize: 18,
      color: "#172554",
    }}>
      {activeTab}
    </h3>

    <p style={{
      color: "#64748b",
      marginTop: 7,
      fontSize: 13,
    }}>
      Your {activeTab.toLowerCase()} information will appear here.
    </p>
  </section>
)}
       </div>
      {/* SPACE FOR FLOATING BOTTOM NAVIGATION */}
<div style={{ height: 150, width: "100%" }} />
     {/* SHOPPA FLOATING BOTTOM NAVIGATION */}
<nav style={{
  position: "fixed",
  bottom: 12,
  left: "50%",
  transform: "translateX(-50%)",
  width: "calc(100% - 24px)",
  maxWidth: 520,
  padding: 10,
  borderRadius: 24,
  background: "linear-gradient(145deg, #ffffff, #e8eef9)",
  boxShadow: "0 8px 25px rgba(15, 23, 42, 0.22), inset 0 2px 4px white",
  border: "1px solid #dbe5f5",
  display: "grid",
  gridTemplateColumns: "repeat(4, 1fr)",
  gap: 8,
  zIndex: 1000,
}}>
 
  {[
    { label: "PACKAGES", tab: "Packages", icon: "📦", color: "#D4AF37" },
    { label: "INVESTMENTS", tab: "Investments", icon: "📈", color: "#10B981" },
    { label: "REFERRALS", tab: "Referrals", icon: "👥", color: "#C084FC" },
    { label: "WALLET", tab: "Wallet", icon: "💰", color: "#D4AF37" },
  ].map((item) => {
    const active = activeTab === item.tab;

    return (
      <button
        key={item.tab}
        onClick={() => setActiveTab(item.tab)}
        style={{
          border: "none",
          borderRadius: 17,
          padding: "10px 2px",
          background: active
            ? `linear-gradient(145deg, ${item.color}, #123d2b)`
            : "linear-gradient(145deg, #263b30, #101b15)",
          color: active ? "#ffffff" : "#d6c28a",
          boxShadow: active
            ? `0 6px 14px ${item.color}55, inset 0 2px 4px rgba(255,255,255,0.25), inset 0 -3px 5px rgba(0,0,0,0.35)`
            : "0 4px 8px rgba(0,0,0,0.4), inset 0 2px 3px rgba(255,255,255,0.08), inset 0 -3px 4px rgba(0,0,0,0.4)",
          cursor: "pointer",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 5,
          transform: active ? "translateY(-4px)" : "translateY(0)",
          transition: "all 0.2s ease",
        }}
      >
        <span style={{ fontSize: 22 }}>{item.icon}</span>
        <span style={{ fontSize: 9, fontWeight: 900, letterSpacing: 0.3 }}>
          {item.label}
        </span>
        {active && (
          <span
            style={{
              width: 17,
              height: 3,
              borderRadius: 5,
              background: "#D4AF37",
            }}
          />
        )}
      </button>
    );
  })}
</nav>
    </main>
  );
}
