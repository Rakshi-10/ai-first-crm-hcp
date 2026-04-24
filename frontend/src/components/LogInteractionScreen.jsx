import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import ChatInterfacePanel from "./ChatInterfacePanel";
import CrmHeader from "./CrmHeader";
import InteractionFormCard from "./InteractionFormCard";
import KpiSummaryStrip from "./KpiSummaryStrip";
import ToastNotification from "./ToastNotification";
import {
  addUserChatMessage,
  applyAiPreviewToForm,
  dismissToast,
  resetForm,
  setValidationErrors,
  submitChatInteraction,
  submitInteraction,
  updateFormField,
} from "../features/crm/crmSlice";
import { suggestedQuestions } from "../data/mockData";

const interactionTypes = ["Visit", "Call", "Webinar"];

const LogInteractionScreen = () => {
  const dispatch = useDispatch();
  const { formData, options, chatMessages, loading, validationErrors, aiSuggestions, toast, recentInteractions, summary } =
    useSelector((state) => state.crm);
  const [message, setMessage] = useState("");
  const [mode, setMode] = useState("chat");

  useEffect(() => {
    if (!toast) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      dispatch(dismissToast());
    }, 2800);

    return () => window.clearTimeout(timer);
  }, [dispatch, toast]);

  const latestPreview = [...chatMessages].reverse().find((item) => item.preview)?.preview || null;

  const handleFieldChange = (field, value) => {
    dispatch(
      updateFormField({
        field,
        value,
      })
    );
  };

  const handleReset = () => {
    dispatch(resetForm());
  };

  const handleSave = async () => {
    const errors = {};
    if (!formData.hcpName.trim()) {
      errors.hcpName = "HCP Name is required.";
    }
    if (!formData.specialty) {
      errors.specialty = "Specialty is required.";
    }
    if (!formData.dateTime) {
      errors.dateTime = "Date & Time is required.";
    }
    if (!formData.notes.trim()) {
      errors.notes = "Notes are required.";
    }

    dispatch(setValidationErrors(errors));
    if (Object.keys(errors).length) {
      return;
    }

    await dispatch(submitInteraction(formData));
  };

  const handleSend = async (event) => {
    event.preventDefault();
    await sendMessage(message);
  };

  const sendMessage = async (rawMessage) => {
    const currentMessage = rawMessage.trim();
    if (!currentMessage) {
      return;
    }

    setMessage("");
    dispatch(addUserChatMessage(currentMessage));
    await dispatch(submitChatInteraction(currentMessage));
  };

  const applyToForm = () => {
    if (!latestPreview) {
      return;
    }

    dispatch(applyAiPreviewToForm(latestPreview));
    setMode("form");
  };

  const loadInteractionIntoForm = (interaction) => {
    dispatch(updateFormField({ field: "hcpName", value: interaction.hcpName }));
    dispatch(updateFormField({ field: "specialty", value: interaction.specialty || "" }));
    dispatch(updateFormField({ field: "productsDiscussed", value: interaction.product ? [interaction.product] : [] }));
    dispatch(updateFormField({ field: "interactionType", value: interaction.interactionType || "Visit" }));
    dispatch(updateFormField({ field: "sentiment", value: interaction.sentiment || "neutral" }));
    dispatch(updateFormField({ field: "notes", value: interaction.notes || "" }));
    dispatch(
      updateFormField({
        field: "dateTime",
        value: interaction.dateTime ? String(interaction.dateTime).slice(0, 16) : "",
      })
    );
    dispatch(updateFormField({ field: "followUpDate", value: interaction.followUpDate || "" }));
    dispatch(updateFormField({ field: "attachments", value: interaction.attachments || [] }));
    setMode("form");
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,#dbeafe_0%,transparent_24%),linear-gradient(180deg,#eff8ff_0%,#f8fbff_100%)] p-4 text-gray-800 md:p-6">
      <div className="mx-auto flex min-h-[calc(100vh-2rem)] max-w-7xl flex-col gap-4">
        <CrmHeader mode={mode} onModeChange={setMode} />

        <ToastNotification toast={toast} onClose={() => dispatch(dismissToast())} />

        <div className="grid flex-1 gap-4 xl:grid-cols-[1.5fr_1fr]">
          {mode === "form" ? (
            <InteractionFormCard
              form={formData}
              loading={loading.form}
              hcpOptions={options.hcps}
              specialtyOptions={options.specialties}
              interactionTypes={interactionTypes}
              productOptions={options.products}
              onFieldChange={handleFieldChange}
              onReset={handleReset}
              onSave={handleSave}
              validationErrors={validationErrors}
            />
          ) : (
            <ChatInterfacePanel
              messages={chatMessages}
              loading={loading.chat}
              message={message}
              onMessageChange={setMessage}
              onSend={handleSend}
              onApplyToForm={applyToForm}
              suggestion={aiSuggestions[0]}
              suggestedQuestions={suggestedQuestions}
              onSuggestedQuestionClick={sendMessage}
            />
          )}

          <KpiSummaryStrip
            summary={summary}
            recentInteractions={recentInteractions}
            onLoadInteraction={loadInteractionIntoForm}
          />
        </div>
      </div>
    </div>
  );
};

export default LogInteractionScreen;
