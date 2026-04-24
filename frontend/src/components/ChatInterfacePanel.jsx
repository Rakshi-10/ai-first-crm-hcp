import AIExtractedCard from "./AIExtractedCard";

const ChatInterfacePanel = ({
  messages,
  loading,
  message,
  onMessageChange,
  onSend,
  onApplyToForm,
  suggestion,
  suggestedQuestions,
  onSuggestedQuestionClick,
}) => {
  const conversation = messages.slice(1);

  return (
    <section className="flex min-h-[700px] flex-col rounded-[34px] border border-slate-200 bg-[linear-gradient(180deg,#fffefc_0%,#fff7ed_100%)] p-5 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.24)]">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-teal-700">
            AI Workspace
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-slate-950">Conversational capture</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Let the rep speak naturally while the assistant translates the conversation into CRM-ready structure.
          </p>
        </div>
        <div className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-medium text-white">
          LangGraph Live
        </div>
      </div>

      <div className="rounded-[24px] border border-orange-100 bg-white/90 p-4 text-sm leading-6 text-slate-600">
        Ask for logging, editing, summaries, history, or next-best-action guidance in one place.
      </div>

      {suggestedQuestions?.length > 0 && (
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {suggestedQuestions.slice(0, 4).map((question) => (
            <button
              key={question}
              type="button"
              onClick={() => onSuggestedQuestionClick(question)}
              className="rounded-[18px] border border-stone-200 bg-white px-4 py-3 text-left text-xs font-medium leading-5 text-slate-700 transition hover:border-orange-200 hover:bg-orange-50"
            >
              {question}
            </button>
          ))}
        </div>
      )}

      <div className="mt-5 flex-1 space-y-4 overflow-y-auto pr-2">
        {conversation.map((item) => (
          <div key={item.id} className={item.role === "user" ? "flex justify-end" : "flex justify-start"}>
            {item.role === "user" ? (
              <div className="max-w-[82%] rounded-[26px_26px_8px_26px] bg-[linear-gradient(135deg,#7c2d12_0%,#0f172a_100%)] px-5 py-4 text-sm leading-7 text-white shadow-lg shadow-slate-200">
                {item.text}
              </div>
            ) : (
              <div className="max-w-[88%] rounded-[26px_26px_26px_8px] border border-stone-200 bg-white px-5 py-5 shadow-sm">
                <p className="text-sm leading-7 text-slate-700">{item.text}</p>

                {item.recommendation && (
                  <div className="mt-4 rounded-[20px] border border-emerald-100 bg-[linear-gradient(135deg,#ecfdf5_0%,#f0fdf4_100%)] p-4">
                    <p className="text-sm leading-7 text-emerald-950">{item.recommendation}</p>
                    <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-emerald-700">
                      Suggested next action
                    </p>
                  </div>
                )}

                {item.preview && (
                  <div className="mt-4">
                    <AIExtractedCard preview={item.preview} onApply={onApplyToForm} />
                  </div>
                )}
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="rounded-[26px_26px_26px_8px] border border-stone-200 bg-white px-5 py-4 shadow-sm">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-orange-400 [animation-delay:-0.2s]" />
                <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-orange-400 [animation-delay:-0.1s]" />
                <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-orange-400" />
              </div>
            </div>
          </div>
        )}
      </div>

      <form onSubmit={onSend} className="mt-5 rounded-[26px] border border-stone-200 bg-white p-3 shadow-sm">
        <div className="flex items-end gap-3">
          <textarea
            value={message}
            onChange={(event) => onMessageChange(event.target.value)}
            rows={1}
            placeholder="Type an HCP interaction, summary request, or next-step question..."
            className="min-h-[62px] flex-1 resize-none rounded-[20px] border border-stone-200 bg-stone-50 px-4 py-4 text-sm text-slate-900 outline-none transition focus:border-orange-300 focus:bg-white focus:ring-4 focus:ring-orange-100"
          />
          <button
            type="submit"
            disabled={loading || !message.trim()}
            className="rounded-[20px] bg-[linear-gradient(135deg,#f97316_0%,#0f766e_100%)] px-7 py-4 text-sm font-semibold text-white shadow-lg shadow-orange-100 transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Send
          </button>
        </div>
      </form>

      {suggestion && (
        <div className="mt-4 rounded-[22px] border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          Suggested next action: {suggestion}
        </div>
      )}
    </section>
  );
};

export default ChatInterfacePanel;
