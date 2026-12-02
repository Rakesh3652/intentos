import { Route, Routes, useLocation } from "react-router-dom";
import Header from "./components/Header";
import WakeBanner from "./components/WakeBanner";
import IntentDock from "./components/IntentDock";
import Overview from "./pages/Overview";
import Products from "./pages/Products";
import Orders from "./pages/Orders";
import Payments from "./pages/Payments";
import Reports from "./pages/Reports";
import Trail from "./pages/Trail";

export default function App() {
  const { pathname } = useLocation();

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[1760px] flex-col gap-4 px-4 py-4 sm:px-6 lg:px-8">
      <Header />
      <WakeBanner />
      {pathname !== "/" && <IntentDock />}
      <main className="flex-1 pb-8">
        <Routes>
          <Route path="/" element={<Overview />} />
          <Route path="/products" element={<Products />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/payments" element={<Payments />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/trail" element={<Trail />} />
        </Routes>
      </main>
    </div>
  );
}