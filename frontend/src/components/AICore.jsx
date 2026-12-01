export default function AICore({ busy }) {
  return (
    <div aria-hidden="true" className="flex h-[260px] items-center justify-center [perspective:900px]">
      <div className={`core relative h-[210px] w-[210px] ${busy ? "core-fast" : ""}`}>
        <div className="absolute inset-0 rounded-full border-2 border-volt/90 [transform:rotateX(72deg)]" />
        <div className="absolute inset-[15px] rounded-full border-2 border-violet [transform:rotateY(72deg)]" />
        <div className="absolute inset-[30px] rounded-full border border-dashed border-white/55 [transform:rotateX(25deg)_rotateY(45deg)]" />
        <div className="absolute inset-0 rounded-full border border-violet/45 [transform:rotateX(-40deg)_rotateY(20deg)]" />
        <div className="floaty absolute left-[62px] top-[62px] h-[86px] w-[86px] rounded-full bg-[radial-gradient(circle_at_34%_28%,#f6ffdc_0%,#c8ff3d_32%,#6d28d9_82%)] shadow-[0_0_70px_rgba(200,255,61,.45),0_0_120px_rgba(139,92,246,.35)]" />
      </div>
    </div>
  );
}