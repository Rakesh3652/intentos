import { Link } from "react-router-dom";
import Card from "../Card";

export default function PaymentsCard({ payments }) {
  const succeeded = payments.filter((p) => p.status === "SUCCESS").length;
  const failed = payments.filter((p) => p.status === "FAILED").length;
  const refunded = payments.filter((p) => p.status === "REFUNDED").length;

  return (
    <Card className="flex flex-col gap-3.5">
      <div className="flex items-center justify-between">
        <span className="text-base font-extrabold">Payments</span>
        <Link to="/payments" className="text-xs text-muted hover:text-white">
          Open
        </Link>
      </div>

      <div aria-hidden="true" className="h-[132px] [perspective:900px]">
        <div className="flip relative mx-auto h-[132px] w-[214px]">
          <div className="face absolute inset-0 flex flex-col justify-between rounded-[18px] bg-[linear-gradient(135deg,#8b5cf6,#2e1065)] p-4">
            <div className="flex justify-between">
              <span className="font-extrabold">NovaPay</span>
              <span className="h-[22px] w-[30px] rounded-[5px] bg-volt" />
            </div>
            <span className="font-mono tracking-[2px]">•••• •••• 4417</span>
          </div>
          <div className="face absolute inset-0 overflow-hidden rounded-[18px] bg-volt [transform:rotateY(180deg)]">
            <div className="mt-[22px] h-7 bg-volt-ink" />
            <div className="mx-4 mt-3.5 h-[22px] rounded bg-volt-ink/20" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        <div className="rounded-[14px] bg-panel-2 p-3">
          <div className="text-xs text-muted">Succeeded</div>
          <div className="text-2xl font-extrabold text-volt">{succeeded}</div>
        </div>
        <div className="rounded-[14px] bg-panel-2 p-3">
          <div className="text-xs text-muted">Failed</div>
          <div className="text-2xl font-extrabold text-warn">{failed}</div>
        </div>
        <div className="rounded-[14px] bg-panel-2 p-3">
          <div className="text-xs text-muted">Refunded</div>
          <div className="text-2xl font-extrabold text-violet">{refunded}</div>
        </div>
      </div>
    </Card>
  );
}