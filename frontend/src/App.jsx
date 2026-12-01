import { Route, Routes } from "react-router-dom";
import Header from "./components/Header";
import WakeBanner from "./components/WakeBanner";
import Placeholder from "./pages/Placeholder";

export default function App() {
  return (
    <div className="mx-auto flex min-h-screen max-w-[1232px] flex-col gap-4 p-4 sm:p-6">
      <Header />
      <WakeBanner />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Placeholder title="Overview" />} />
          <Route path="/products" element={<Placeholder title="Products" />} />
          <Route path="/orders" element={<Placeholder title="Orders" />} />
          <Route path="/payments" element={<Placeholder title="Payments" />} />
          <Route path="/reports" element={<Placeholder title="Reports" />} />
          <Route path="/trail" element={<Placeholder title="Action trail" />} />
        </Routes>
      </main>
    </div>
  );
}