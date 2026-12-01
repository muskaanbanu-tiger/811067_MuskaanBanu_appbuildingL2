export function LoadingSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading weather forecast" className="space-y-6 animate-pulse">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 h-72 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div className="space-y-2.5">
              <div className="h-7 w-44 bg-slate-200 rounded" />
              <div className="h-3.5 w-72 bg-slate-100 rounded" />
            </div>
            <div className="h-10 w-24 bg-slate-100 rounded" />
          </div>
          <div className="h-14 w-36 bg-slate-200 rounded" />
          <div className="pt-5 border-t border-slate-100 grid grid-cols-4 gap-4">
            <div className="h-10 bg-slate-100 rounded" />
            <div className="h-10 bg-slate-100 rounded" />
            <div className="h-10 bg-slate-100 rounded" />
            <div className="h-10 bg-slate-100 rounded" />
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 h-72 flex flex-col justify-between">
          <div className="h-5 w-48 bg-slate-200 rounded" />
          <div className="space-y-4">
            <div className="h-14 bg-slate-100 rounded" />
            <div className="h-14 bg-slate-100 rounded" />
            <div className="h-14 bg-slate-100 rounded" />
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 h-96">
        <div className="h-5 w-64 bg-slate-200 rounded" />
        <div className="mt-6 h-68 bg-slate-100 rounded" />
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="h-5 w-40 bg-slate-200 rounded" />
        <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {Array.from({ length: 7 }).map((_, idx) => (
            <div key={idx} className="h-36 bg-slate-100 rounded-lg" />
          ))}
        </div>
      </div>
    </div>
  );
}
