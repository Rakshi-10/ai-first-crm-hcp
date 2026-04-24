const AIExtractedCard = ({ preview, onApply }) => {
  if (!preview) {
    return null;
  }

  return (
    <div className="rounded-[24px] border border-stone-200 bg-stone-50 p-4">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">AI Extracted Data</h3>
          <p className="mt-1 text-xs text-slate-500">Review before loading this into the form.</p>
        </div>
        <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-800">
          Ready
        </span>
      </div>

      <div className="grid gap-3 text-sm text-slate-700 sm:grid-cols-2">
        <div>
          <span className="font-medium text-slate-500">Doctor</span>
          <p className="mt-1 text-slate-900">{preview.hcpName}</p>
        </div>
        <div>
          <span className="font-medium text-slate-500">Product</span>
          <p className="mt-1 text-slate-900">{preview.product}</p>
        </div>
        <div>
          <span className="font-medium text-slate-500">Sentiment</span>
          <p className="mt-1 text-slate-900">{preview.sentiment || "neutral"}</p>
        </div>
        <div>
          <span className="font-medium text-slate-500">Follow-up</span>
          <p className="mt-1 text-slate-900">{preview.followUp}</p>
        </div>
      </div>

      <button
        type="button"
        onClick={onApply}
        className="mt-5 rounded-[18px] bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition hover:bg-stone-100"
      >
        Load into Form
      </button>
    </div>
  );
};

export default AIExtractedCard;
