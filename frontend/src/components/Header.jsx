import { NavLink } from "react-router-dom";
import { motion } from "motion/react";
import { Zap } from "lucide-react";
import { useUser } from "../context/UserContext";

const links = [
  { to: "/", label: "Overview" },
  { to: "/products", label: "Products" },
  { to: "/orders", label: "Orders" },
  { to: "/payments", label: "Payments" },
  { to: "/reports", label: "Reports" },
  { to: "/trail", label: "Trail" },
];

const roleLabels = { ADMIN: "Admin", SUPPORT: "Support", VIEWER: "Viewer" };

export default function Header() {
  const { users, currentEmail, setCurrentEmail } = useUser();

  return (
    <header className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-line bg-panel/90 p-2.5 pl-4 backdrop-blur">
      <div className="flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-volt">
          <Zap size={18} strokeWidth={2.6} className="text-volt-ink" />
        </div>
        <span className="text-lg font-extrabold">IntentOS</span>
        <span className="rounded-lg border border-line-2 px-2 py-1 text-xs text-muted">NovaMart</span>
      </div>

      <nav className="flex flex-wrap gap-1 rounded-full border border-line bg-[#0c0c12] p-1 text-[13px] font-semibold">
        {links.map((link) => (
          <NavLink key={link.to} to={link.to} end={link.to === "/"} className="relative rounded-full px-4 py-2">
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-full bg-white"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
                )}
                <span className={`relative ${isActive ? "text-ink" : "text-muted hover:text-white"}`}>
                  {link.label}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="flex items-center gap-2">
        <span className="text-xs text-muted">Acting as</span>
        <div className="flex gap-1 rounded-full border border-line bg-[#0c0c12] p-1">
          {users.map((user) => {
            const active = user.email === currentEmail;
            return (
              <button
                key={user.email}
                title={user.name}
                onClick={() => setCurrentEmail(user.email)}
                className={`rounded-full px-3.5 py-2 text-[13px] font-bold transition ${
                  active ? "bg-volt text-volt-ink" : "text-[#c9c9d6] hover:text-white"
                }`}
              >
                {roleLabels[user.role]}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}