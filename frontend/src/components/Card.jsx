export default function Card({ className = "", children }) {
  return (
    <div className={`tilt rounded-[28px] border border-line bg-panel p-[22px] ${className}`}>
      {children}
    </div>
  );
}