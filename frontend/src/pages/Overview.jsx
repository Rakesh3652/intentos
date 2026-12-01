import { useEffect, useState } from "react";
import { getLastMonthReport, getPayments } from "../api/client";
import { useIntent } from "../context/IntentContext";
import { useUser } from "../context/UserContext";
import IntentHero from "../components/overview/IntentHero";
import TrailMini from "../components/overview/TrailMini";
import LivePlan from "../components/overview/LivePlan";
import PaymentsCard from "../components/overview/PaymentsCard";
import RevenueCard from "../components/overview/RevenueCard";
import FailureReasonsCard from "../components/overview/FailureReasonsCard";

export default function Overview() {
  const { status } = useUser();
  const { version } = useIntent();
  const [report, setReport] = useState(null);
  const [payments, setPayments] = useState([]);

  useEffect(() => {
    if (status !== "ready") return;
    getLastMonthReport().then(setReport).catch(() => {});
    getPayments().then(setPayments).catch(() => {});
  }, [status, version]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-4">
        <div className="min-w-0 flex-[999_1_640px]">
          <IntentHero />
        </div>
        <div className="flex-[1_1_300px]">
          <TrailMini />
        </div>
      </div>

      <div className="flex flex-wrap gap-4">
        <div className="min-w-0 flex-[999_1_520px]">
          <LivePlan />
        </div>
        <div className="flex-[1_1_280px]">
          <PaymentsCard payments={payments} />
        </div>
      </div>

      <div className="flex flex-wrap gap-4">
        <div className="min-w-0 flex-[999_1_520px]">
          <RevenueCard report={report} />
        </div>
        <div className="flex-[1_1_280px]">
          <FailureReasonsCard report={report} />
        </div>
      </div>
    </div>
  );
}