"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, CircleCheck, Clock3, PackageCheck } from "lucide-react";
import { protectedApi } from "@/lib/api";
export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="container payment-state page-shell">
          Checking payment status…
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}
function PaymentSuccessContent() {
  const params = useSearchParams();
  const orderId = params.get("order_id");
  const sessionId = params.get("session_id");
  const [status, setStatus] = useState<"checking" | "paid" | "pending">(
    "checking",
  );
  useEffect(() => {
    let active = true;
    let attempts = 0;
    const verify = async () => {
      try {
        if (!orderId) throw new Error("Missing order reference.");
        const result = await protectedApi.get<{
          data: { paymentStatus?: string };
        }>(`/api/payments/${encodeURIComponent(orderId)}`);
        if (active && result.data.paymentStatus === "paid") setStatus("paid");
        else if (active && attempts++ < 4)
          setTimeout(() => void verify(), 1600);
        else if (active) setStatus("pending");
      } catch {
        if (active) setStatus("pending");
      }
    };
    void verify();
    return () => {
      active = false;
    };
  }, [orderId, sessionId]);
  return (
    <div className="container payment-state page-shell">
      <span className="payment-icon">
        {status === "paid" ? (
          <Check size={27} />
        ) : status === "checking" ? (
          <Clock3 size={25} />
        ) : (
          <CircleCheck size={26} />
        )}
      </span>
      <span className="eyebrow">
        {status === "paid"
          ? "Payment verified"
          : status === "checking"
            ? "Checking your payment"
            : "Checkout complete"}
      </span>
      <h1>
        {status === "paid"
          ? "That good find is yours."
          : status === "checking"
            ? "One moment, please."
            : "Your payment is processing."}
      </h1>
      <p>
        {status === "paid"
          ? "The marketplace has confirmed your payment. Your order is ready to follow from your dashboard."
          : status === "checking"
            ? "We’re waiting for the payment provider’s secure confirmation."
            : "Your provider is still confirming the payment. Check your orders shortly for the latest status."}
      </p>
      {status === "paid" && (
        <span className="payment-confirm">
          <PackageCheck size={17} /> Order confirmation is in your dashboard
        </span>
      )}
      <div className="payment-actions">
        <Link className="button button-coral" href="/dashboard/user/orders">
          View my orders
        </Link>
        <Link className="soft-link" href="/listings">
          Keep exploring
        </Link>
      </div>
    </div>
  );
}
