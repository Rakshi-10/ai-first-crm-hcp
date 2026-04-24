const CrmHeader = ({ mode, onModeChange }) => {
  const modes = [
    { id: "form", label: "Structured Form" },
    { id: "chat", label: "AI Workspace" },
  ];

  return (
    <header className="overflow-hidden rounded-[36px] border border-amber-100 bg-[linear-gradient(135deg,#fffaf2_0%,#ffffff_52%,#eef7ff_100%)] shadow-[0_30px_80px_-42px_rgba(120,53,15,0.28)]">
      <div className="grid gap-8 px-7 py-8 lg:grid-cols-[1.6fr_0.8fr]">
        <div className="relative">
          <div className="absolute -left-10 -top-12 h-32 w-32 rounded-full bg-amber-200/35 blur-3xl" />
          <div className="absolute left-36 top-8 h-24 w-24 rounded-full bg-sky-200/30 blur-3xl" />
          <div className="relative">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-amber-700">
              Life Sciences CRM
            </p>
            <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight text-slate-950">
              HCP Interaction Capture Workspace
            </h1>
            <p className="mt-4 max-w-3xl text-base leading-7 text-slate-600">
              Capture field insights through guided CRM forms or an AI-driven conversation flow.
              LangGraph orchestrates the workflow while Groq extracts structured interaction data.
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-[30px] border border-slate-200/80 bg-white/80 p-4 backdrop-blur">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
              Workspace Mode
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Switch between manual entry and AI-assisted capture without leaving the screen.
            </p>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2 rounded-[24px] bg-slate-100 p-2">
            {modes.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onModeChange(item.id)}
                className={`rounded-[18px] px-4 py-3 text-sm font-semibold transition ${
                  mode === item.id
                    ? "bg-slate-950 text-white shadow-sm"
                    : "bg-transparent text-slate-600 hover:text-slate-900"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
};

export default CrmHeader;
