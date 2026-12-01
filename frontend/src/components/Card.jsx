export default function Card({ className = "", pad = "p-[22px]", children }) {
  return (
    <div className={`tilt h-full rounded-[28px] border border-line bg-panel ${pad} ${className}`}>
      {children}
    </div>
  );
}