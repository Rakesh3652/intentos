import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { Headphones, Laptop, Plug, Search, Smartphone, Star, Watch, X } from "lucide-react";
import Card from "../components/Card";
import PageHeader from "../components/PageHeader";
import FilterPills from "../components/FilterPills";
import { compareProducts, getProducts } from "../api/client";
import { useUser } from "../context/UserContext";
import { useIntent } from "../context/IntentContext";
import { inr } from "../utils/format";

const ICONS = {
  Phones: Smartphone,
  Laptops: Laptop,
  Audio: Headphones,
  Wearables: Watch,
  Accessories: Plug,
};

const CATEGORIES = [
  { label: "All", value: "" },
  { label: "Phones", value: "Phones" },
  { label: "Laptops", value: "Laptops" },
  { label: "Audio", value: "Audio" },
  { label: "Wearables", value: "Wearables" },
  { label: "Accessories", value: "Accessories" },
];

export default function Products() {
  const [params, setParams] = useSearchParams();
  const query = params.get("query") ?? "";
  const category = params.get("category") ?? "";
  const compareParam = params.get("compareIds") ?? "";
  const compareIds = useMemo(
    () => compareParam.split(",").filter(Boolean).map(Number),
    [compareParam]
  );

  const { status } = useUser();
  const { version } = useIntent();
  const [products, setProducts] = useState([]);
  const [comparison, setComparison] = useState(null);
  const [search, setSearch] = useState(query);

  useEffect(() => setSearch(query), [query]);

  useEffect(() => {
    if (status !== "ready") return;
    const request = {};
    if (query) request.search = query;
    if (category) request.category = category;
    getProducts(request).then(setProducts).catch(() => setProducts([]));
  }, [status, query, category, version]);

  useEffect(() => {
    if (status !== "ready" || compareIds.length < 2) {
      setComparison(null);
      return;
    }
    compareProducts(compareIds).then(setComparison).catch(() => setComparison(null));
  }, [status, compareIds]);

  const update = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
    setParams(next);
  };

  const toggleCompare = (id) => {
    const ids = compareIds.includes(id)
      ? compareIds.filter((x) => x !== id)
      : [...compareIds, id].slice(-4);
    update({ compareIds: ids.join(",") });
  };

  const badgesFor = (name) => {
    if (!comparison) return [];
    const badges = [];
    if (comparison.cheapest === name) badges.push("Cheapest");
    if (comparison.highestRated === name) badges.push("Best rated");
    if (comparison.mostInStock === name) badges.push("Most stock");
    return badges;
  };

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Products" subtitle={`${products.length} products in the NovaMart catalog`}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            update({ query: search.trim(), category: "" });
          }}
          className="flex items-center gap-2 rounded-2xl border border-line bg-panel py-1 pl-3 pr-1"
        >
          <Search size={16} className="text-muted" aria-hidden="true" />
          <label htmlFor="product-search" className="sr-only">
            Search products
          </label>
          <input
            id="product-search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products"
            className="h-10 w-48 bg-transparent text-sm outline-none placeholder:text-muted"
          />
          <button type="submit" className="h-10 rounded-xl bg-white px-4 text-[13px] font-bold text-ink">
            Search
          </button>
        </form>
      </PageHeader>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterPills options={CATEGORIES} value={category} onChange={(value) => update({ category: value, query: "" })} />
        <span className="text-[13px] text-muted">
          {compareIds.length > 0 ? `${compareIds.length} selected to compare` : "Pick 2–4 products to compare"}
        </span>
      </div>

      <AnimatePresence>
        {comparison && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
          >
            <Card className="flex flex-col gap-4 border-volt/50">
              <div className="flex items-center justify-between">
                <span className="text-lg font-extrabold">Side-by-side comparison</span>
                <button
                  onClick={() => update({ compareIds: "" })}
                  className="flex items-center gap-1 rounded-xl border border-line-2 px-3 py-1.5 text-xs font-semibold text-muted hover:text-white"
                >
                  <X size={14} /> Clear
                </button>
              </div>

              <div className="flex flex-wrap gap-2 text-[13px]">
                <span className="rounded-full bg-volt/15 px-3 py-1.5 text-volt">Cheapest: {comparison.cheapest}</span>
                <span className="rounded-full bg-violet/15 px-3 py-1.5 text-[#c4b5fd]">
                  Best rated: {comparison.highestRated}
                </span>
                <span className="rounded-full bg-white/10 px-3 py-1.5">Most in stock: {comparison.mostInStock}</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[520px] text-left text-sm">
                  <thead>
                    <tr className="text-muted">
                      <th className="py-2 pr-4 font-semibold"> </th>
                      {comparison.products.map((p) => (
                        <th key={p.id} className="py-2 pr-4 font-bold text-white">
                          {p.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ["Price", (p) => inr(p.price)],
                      ["Rating", (p) => `${p.rating} ★`],
                      ["Stock", (p) => p.stock],
                      ["Category", (p) => p.category],
                      ["Details", (p) => p.description],
                    ].map(([label, render]) => (
                      <tr key={label} className="border-t border-line">
                        <td className="py-2.5 pr-4 text-muted">{label}</td>
                        {comparison.products.map((p) => (
                          <td key={p.id} className="py-2.5 pr-4">
                            {render(p)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-4">
        {products.map((product, i) => {
          const Icon = ICONS[product.category] ?? Plug;
          const selected = compareIds.includes(product.id);
          const badges = badgesFor(product.name);
          return (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
            >
              <Card className={`flex flex-col gap-3 ${selected ? "ring-2 ring-volt" : ""}`}>
                <div className="flex items-start justify-between">
                  <div
                    className="floaty flex h-14 w-14 items-center justify-center rounded-2xl bg-[radial-gradient(circle_at_30%_25%,#f6ffdc,#c8ff3d_40%,#6d28d9_100%)] shadow-[0_12px_30px_rgba(200,255,61,.25)]"
                    style={{ animationDelay: `${i * 0.3}s` }}
                  >
                    <Icon size={26} className="text-volt-ink" aria-hidden="true" />
                  </div>
                  <span className="rounded-lg border border-line-2 px-2 py-1 text-xs text-muted">{product.category}</span>
                </div>

                <div>
                  <h2 className="text-lg font-extrabold leading-tight">{product.name}</h2>
                  <p className="mt-1 text-[13px] text-muted">{product.description}</p>
                </div>

                {badges.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {badges.map((badge) => (
                      <span key={badge} className="rounded-full bg-volt px-2.5 py-1 text-[11px] font-extrabold text-volt-ink">
                        {badge}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-auto flex items-end justify-between gap-2">
                  <div>
                    <div className="text-2xl font-extrabold">{inr(product.price)}</div>
                    <div className="flex items-center gap-1 text-xs text-muted">
                      <Star size={12} className="fill-volt text-volt" aria-hidden="true" />
                      {product.rating} · {product.stock} in stock
                    </div>
                  </div>
                  <button
                    onClick={() => toggleCompare(product.id)}
                    className={`rounded-xl px-3 py-2 text-xs font-bold transition ${
                      selected ? "bg-volt text-volt-ink" : "border border-line-2 text-[#d6d6e2] hover:border-volt"
                    }`}
                  >
                    {selected ? "Selected" : "Compare"}
                  </button>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}