const summaryTileClassName =
  "rounded-[24px] border border-stone-200/90 bg-white px-5 py-4 shadow-[0_16px_40px_-34px_rgba(15,23,42,0.22)]";

const SummaryTile = ({ label, value, accent }) => (
  <div className={summaryTileClassName}>
    <p className="text-sm font-medium text-slate-500">{label}</p>
    <p className={`mt-3 text-[2.6rem] font-semibold leading-none tracking-tight ${accent}`}>{value}</p>
  </div>
);

const badgeToneMap = {
  positive: "bg-emerald-100 text-emerald-800",
  neutral: "bg-stone-200 text-stone-700",
  negative: "bg-rose-100 text-rose-800",
};

const KpiSummaryStrip = ({ summary, recentInteractions, onLoadInteraction }) => {
  const totalMeetings = summary?.total_meetings ?? recentInteractions.length;
  const positiveCount = summary?.sentiments?.positive ?? 0;
  const neutralCount = summary?.sentiments?.neutral ?? 0;
  const negativeCount = summary?.sentiments?.negative ?? 0;
  const productBadges = Object.entries(summary?.products || {});

  return (
    <section className="space-y-4">
      <div className="rounded-[34px] border border-stone-200 bg-[linear-gradient(180deg,#ffffff_0%,#fff8f3_100%)] p-6 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.24)]">
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-teal-700">
            Insights
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-slate-950">Interaction summary</h2>
          <p className="mt-2 text-sm text-slate-500">A quick read on the latest HCP engagement activity.</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <SummaryTile label="Total Meetings" value={totalMeetings} accent="text-slate-950" />
          <SummaryTile label="Positive" value={positiveCount} accent="text-emerald-700" />
          <SummaryTile label="Neutral" value={neutralCount} accent="text-stone-700" />
          <SummaryTile label="Negative" value={negativeCount} accent="text-rose-700" />
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {productBadges.length === 0 ? (
            <span className="rounded-full bg-stone-100 px-4 py-2 text-sm font-medium text-stone-700">
              No products captured yet
            </span>
          ) : (
            productBadges.map(([product, count]) => (
              <span
                key={product}
                className="rounded-full border border-orange-200 bg-orange-50 px-4 py-2 text-sm font-medium text-orange-900"
              >
                {product}: {count}
              </span>
            ))
          )}
        </div>
      </div>

      <div className="rounded-[34px] border border-stone-200 bg-white p-6 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.24)]">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-orange-700">
              Stored Records
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">Interaction history</h2>
            <p className="mt-2 text-sm text-slate-500">
              Saved HCP conversations from PostgreSQL, ready to review or reload into the form.
            </p>
          </div>
          <div className="rounded-full bg-stone-100 px-4 py-2 text-xs font-semibold text-stone-600">
            {recentInteractions.length} records
          </div>
        </div>

        {recentInteractions.length === 0 ? (
          <div className="rounded-[24px] border border-dashed border-stone-300 bg-stone-50 p-6 text-sm text-stone-500">
            No interactions logged yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left">
              <thead>
                <tr className="border-b border-stone-200 text-sm font-semibold text-stone-500">
                  <th className="px-3 pb-4">ID</th>
                  <th className="px-3 pb-4">Doctor</th>
                  <th className="px-3 pb-4">Product</th>
                  <th className="px-3 pb-4">Sentiment</th>
                  <th className="px-3 pb-4">Date</th>
                  <th className="px-3 pb-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {recentInteractions.map((item) => (
                  <tr key={item.id} className="border-b border-stone-100 text-base text-slate-900 last:border-b-0">
                    <td className="px-3 py-4 text-sm font-medium text-slate-700">#{item.id}</td>
                    <td className="px-3 py-4">
                      <div>
                        <p className="font-medium text-slate-900">{item.hcpName}</p>
                        <p className="mt-1 text-sm text-slate-500">{item.specialty}</p>
                      </div>
                    </td>
                    <td className="px-3 py-4 text-sm font-medium text-slate-700">{item.product || "-"}</td>
                    <td className="px-3 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-sm font-semibold ${
                          badgeToneMap[item.sentiment?.toLowerCase?.()] || "bg-stone-200 text-stone-700"
                        }`}
                      >
                        {item.sentiment
                          ? item.sentiment.charAt(0).toUpperCase() + item.sentiment.slice(1)
                          : "Logged"}
                      </span>
                    </td>
                    <td className="px-3 py-4 text-sm text-slate-600">
                      {String(item.dateTime || "").replace("T", " ").slice(0, 16) || "-"}
                    </td>
                    <td className="px-3 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => onLoadInteraction(item)}
                        className="rounded-[16px] border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
                      >
                        Load to form
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
};

export default KpiSummaryStrip;
