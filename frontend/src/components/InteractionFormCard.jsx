const fieldClassName =
  "w-full rounded-[20px] border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-slate-800 transition focus:border-orange-300 focus:bg-white focus:ring-4 focus:ring-orange-100";

const InteractionFormCard = ({
  form,
  loading,
  hcpOptions,
  specialtyOptions,
  interactionTypes,
  productOptions,
  onFieldChange,
  onReset,
  onSave,
  validationErrors,
}) => {
  const selectedProduct = form.productsDiscussed?.[0] || "";

  return (
    <section className="rounded-[34px] border border-stone-200 bg-[linear-gradient(180deg,#fffdf9_0%,#ffffff_100%)] p-6 shadow-[0_24px_70px_-42px_rgba(120,53,15,0.28)]">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-orange-700">
            Manual Capture
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-slate-950">Structured interaction form</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Use this layout when the rep wants precise field-by-field control before saving.
          </p>
        </div>
        <div className="rounded-2xl bg-orange-50 px-4 py-3 text-sm font-medium text-orange-800">
          CRM Ready
        </div>
      </div>

      <form
        className="space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          onSave();
        }}
      >
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">Doctor Name</label>
            <input
              list="hcp-name-options"
              value={form.hcpName}
              onChange={(event) => onFieldChange("hcpName", event.target.value)}
              placeholder="Dr. Mira Shah"
              className={fieldClassName}
            />
            <datalist id="hcp-name-options">
              {hcpOptions.map((hcp) => (
                <option key={hcp} value={hcp} />
              ))}
            </datalist>
            {validationErrors?.hcpName && (
              <p className="mt-2 text-xs text-red-600">{validationErrors.hcpName}</p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">Product</label>
            <input
              list="product-options"
              value={selectedProduct}
              onChange={(event) =>
                onFieldChange("productsDiscussed", event.target.value ? [event.target.value] : [])
              }
              placeholder="NeuroLex"
              className={fieldClassName}
            />
            <datalist id="product-options">
              {productOptions.map((product) => (
                <option key={product} value={product} />
              ))}
            </datalist>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">Specialty</label>
            <select
              value={form.specialty}
              onChange={(event) => onFieldChange("specialty", event.target.value)}
              className={fieldClassName}
            >
              <option value="">Select specialty</option>
              {specialtyOptions.map((specialty) => (
                <option key={specialty} value={specialty}>
                  {specialty}
                </option>
              ))}
            </select>
            {validationErrors?.specialty && (
              <p className="mt-2 text-xs text-red-600">{validationErrors.specialty}</p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">Interaction Type</label>
            <select
              value={form.interactionType}
              onChange={(event) => onFieldChange("interactionType", event.target.value)}
              className={fieldClassName}
            >
              {interactionTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">Sentiment</label>
            <select
              value={form.sentiment}
              onChange={(event) => onFieldChange("sentiment", event.target.value)}
              className={fieldClassName}
            >
              <option value="positive">positive</option>
              <option value="neutral">neutral</option>
              <option value="negative">negative</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">Date & Time</label>
            <input
              type="datetime-local"
              value={form.dateTime}
              onChange={(event) => onFieldChange("dateTime", event.target.value)}
              className={fieldClassName}
            />
            {validationErrors?.dateTime && (
              <p className="mt-2 text-xs text-red-600">{validationErrors.dateTime}</p>
            )}
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">Notes</label>
          <textarea
            rows="5"
            value={form.notes}
            onChange={(event) => onFieldChange("notes", event.target.value)}
            placeholder="Capture efficacy discussion, objections, sample requests, and next steps."
            className={`${fieldClassName} min-h-[150px] resize-none`}
          />
          {validationErrors?.notes && (
            <p className="mt-2 text-xs text-red-600">{validationErrors.notes}</p>
          )}
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onReset}
            className="rounded-[18px] border border-stone-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-stone-50"
          >
            Clear Form
          </button>
          <button
            type="submit"
            disabled={loading}
            className="min-w-[220px] rounded-[18px] bg-[linear-gradient(90deg,#ea580c_0%,#0f766e_100%)] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-orange-100 transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading ? "Saving..." : "Save Interaction"}
          </button>
        </div>
      </form>
    </section>
  );
};

export default InteractionFormCard;
