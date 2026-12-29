function ProductSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-xl border border-slate-100 bg-white">
      <div className="h-56 bg-slate-100" />
      <div className="space-y-3 p-4">
        <div className="h-3 w-20 rounded bg-slate-100" />
        <div className="h-4 w-full rounded bg-slate-100" />
        <div className="h-4 w-2/3 rounded bg-slate-100" />
        <div className="flex justify-between pt-3">
          <div className="h-6 w-20 rounded bg-slate-100" />
          <div className="h-9 w-16 rounded bg-slate-100" />
        </div>
      </div>
    </div>
  );
}

export default ProductSkeleton;
