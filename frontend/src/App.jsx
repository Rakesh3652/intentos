import { Route, Routes } from "react-router-dom";
import Header from "./components/Header";
import WakeBanner from "./components/WakeBanner";
import Placeholder from "./pages/Placeholder";
import Overview from "./pages/Overview";

export default function App() {
  return (
       <div className="mx-auto flex min-h-screen w-full max-w-[1760px] flex-col gap-4 px-4 py-4 sm:px-6 lg:px-8">
      <Header />
      <WakeBanner />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Overview />} />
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