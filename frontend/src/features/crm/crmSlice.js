import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import {
  hcpOptions,
  initialChatMessages,
  productOptions,
  recentInteractionSamples,
  specialtyOptions,
} from "../../data/mockData";
import api from "../../services/api";

const getErrorMessage = (error, fallback) =>
  error.response?.data?.detail || error.message || fallback;

const buildInitialFormData = () => ({
  hcpName: "",
  specialty: "",
  dateTime: "",
  interactionType: "Visit",
  productsDiscussed: [],
  sentiment: "neutral",
  notes: "",
  followUpDate: "",
  attachments: [],
});

const formatStatus = (value) => {
  if (!value) {
    return "Logged";
  }

  return value.charAt(0).toUpperCase() + value.slice(1);
};

const summarizeRecentInteractions = (recentInteractions) => {
  const sentiments = {};
  const products = {};
  let latestInteractionDate = null;

  recentInteractions.forEach((item) => {
    if (item.sentiment) {
      sentiments[item.sentiment] = (sentiments[item.sentiment] || 0) + 1;
    }

    if (item.product) {
      products[item.product] = (products[item.product] || 0) + 1;
    }

    const currentDate = String(item.dateTime || "").slice(0, 10);
    if (currentDate && (!latestInteractionDate || currentDate > latestInteractionDate)) {
      latestInteractionDate = currentDate;
    }
  });

  return {
    total_meetings: recentInteractions.length,
    sentiments,
    products,
    latest_interaction_date: latestInteractionDate,
  };
};

const mapInteractionToRecentItem = (interaction, fallback = {}) => ({
  id: interaction.id,
  hcpName: interaction.doctor_name,
  specialty: interaction.specialty || fallback.specialty || "General Medicine",
  product: interaction.product || fallback.product || "",
  interactionType: interaction.interaction_type || fallback.interactionType || "Visit",
  dateTime: interaction.interaction_datetime || interaction.date,
  sentiment: interaction.sentiment || fallback.sentiment || "neutral",
  status: formatStatus(interaction.sentiment || fallback.sentiment || "neutral"),
  notes: interaction.notes || fallback.notes || "",
  followUpDate: interaction.follow_up_date || fallback.followUpDate || "",
  attachments: interaction.attachments || fallback.attachments || [],
});

const derivePreviewFromChatResponse = (payload, message) => {
  const interaction = payload?.data?.interaction;
  const extracted = payload?.data?.extracted_fields;
  const source = interaction || extracted;
  if (!source) {
    return null;
  }

  return {
    hcpName: source.doctor_name || "Unknown HCP",
    specialty: source.specialty || "General Medicine",
    product: source.product || "Not captured",
    interactionType: source.interaction_type || "Visit",
    followUp: payload?.data?.recommendation || "Suggested next week",
    notes: source.notes || message,
    dateTime: source.interaction_datetime || "",
    date: source.date || "",
    sentiment: source.sentiment || "",
    followUpDate: source.follow_up_date || "",
    attachments: source.attachments || [],
  };
};

export const loadDashboardData = createAsyncThunk(
  "crm/loadDashboardData",
  async (_, { rejectWithValue }) => {
    try {
      const [historyResponse, summaryResponse] = await Promise.all([
        api.get("/history"),
        api.get("/summary"),
      ]);

      return {
        history: historyResponse.data,
        summary: summaryResponse.data,
      };
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Unable to load CRM dashboard data."));
    }
  }
);

export const submitInteraction = createAsyncThunk(
  "crm/submitInteraction",
  async (formData, { rejectWithValue }) => {
    try {
      const payload = {
        doctor_name: formData.hcpName,
        specialty: formData.specialty || null,
        product: formData.productsDiscussed.join(", "),
        interaction_type: formData.interactionType,
        interaction_datetime: formData.dateTime ? new Date(formData.dateTime).toISOString() : null,
        notes: formData.notes,
        sentiment: formData.sentiment || "neutral",
        date: formData.dateTime.slice(0, 10),
        follow_up_date: formData.followUpDate || null,
        attachments: formData.attachments,
      };

      const response = await api.post("/log-interaction", payload);
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Unable to save the interaction."));
    }
  }
);

export const submitChatInteraction = createAsyncThunk(
  "crm/submitChatInteraction",
  async (message, { rejectWithValue }) => {
    try {
      const response = await api.post("/chat-interaction", { message });
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Unable to process the AI interaction."));
    }
  }
);

const crmSlice = createSlice({
  name: "crm",
  initialState: {
    formData: buildInitialFormData(),
    fieldMeta: {},
    validationErrors: {},
    chatMessages: initialChatMessages,
    aiSuggestions: [],
    recentInteractions: recentInteractionSamples,
    summary: null,
    options: {
      hcps: hcpOptions,
      specialties: specialtyOptions,
      products: productOptions,
    },
    loading: {
      form: false,
      chat: false,
      page: false,
    },
    toast: null,
    error: null,
  },
  reducers: {
    updateFormField(state, action) {
      const { field, value, source = "manual" } = action.payload;
      state.formData[field] = value;
      state.validationErrors[field] = "";
      state.fieldMeta[field] = source === "ai" ? "ai" : "manual";
    },
    resetForm(state) {
      state.formData = buildInitialFormData();
      state.validationErrors = {};
      state.fieldMeta = {};
    },
    addUserChatMessage(state, action) {
      state.chatMessages.push({
        id: `user-${Date.now()}`,
        role: "user",
        text: action.payload,
      });
    },
    dismissToast(state) {
      state.toast = null;
    },
    setValidationErrors(state, action) {
      state.validationErrors = action.payload;
    },
    applyAiPreviewToForm(state, action) {
      const preview = action.payload;
      if (preview.hcpName) {
        state.formData.hcpName = preview.hcpName;
        state.fieldMeta.hcpName = "ai";
      }
      if (preview.specialty) {
        state.formData.specialty = preview.specialty;
        state.fieldMeta.specialty = "ai";
      }
      if (preview.product) {
        state.formData.productsDiscussed = [preview.product];
        state.fieldMeta.productsDiscussed = "ai";
      }
      if (preview.interactionType) {
        state.formData.interactionType = preview.interactionType;
        state.fieldMeta.interactionType = "ai";
      }
      if (preview.notes) {
        state.formData.notes = preview.notes;
        state.fieldMeta.notes = "ai";
      }
      if (preview.sentiment) {
        state.formData.sentiment = preview.sentiment;
        state.fieldMeta.sentiment = "ai";
      }
      if (preview.dateTime) {
        state.formData.dateTime = new Date(preview.dateTime).toISOString().slice(0, 16);
        state.fieldMeta.dateTime = "ai";
      } else if (preview.date) {
        state.formData.dateTime = `${preview.date}T10:00`;
        state.fieldMeta.dateTime = "ai";
      }
      if (preview.followUpDate || preview.followUp) {
        state.formData.followUpDate =
          preview.followUpDate ||
          new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
        state.fieldMeta.followUpDate = "ai";
      }
      if (preview.attachments?.length) {
        state.formData.attachments = preview.attachments;
        state.fieldMeta.attachments = "ai";
      }
      if (!state.formData.specialty) {
        state.formData.specialty = "General Medicine";
        state.fieldMeta.specialty = "ai";
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadDashboardData.pending, (state) => {
        state.loading.page = true;
        state.error = null;
      })
      .addCase(loadDashboardData.fulfilled, (state, action) => {
        state.loading.page = false;
        state.recentInteractions = action.payload.history.map((item) => ({
          id: item.id,
          hcpName: item.doctor_name,
          specialty: item.specialty || "General Medicine",
          product: item.product,
          interactionType: item.interaction_type || "Visit",
          dateTime: item.interaction_datetime || item.date,
          sentiment: item.sentiment,
          status: formatStatus(item.sentiment),
          notes: item.notes,
          followUpDate: item.follow_up_date,
          attachments: item.attachments || [],
        }));
        state.summary = action.payload.summary || summarizeRecentInteractions(state.recentInteractions);
      })
      .addCase(loadDashboardData.rejected, (state, action) => {
        state.loading.page = false;
        state.error = action.payload;
      })
      .addCase(submitInteraction.pending, (state) => {
        state.loading.form = true;
        state.error = null;
      })
      .addCase(submitInteraction.fulfilled, (state, action) => {
        state.loading.form = false;
        state.recentInteractions.unshift(
          mapInteractionToRecentItem(action.payload, {
            specialty: state.formData.specialty,
            interactionType: state.formData.interactionType,
            sentiment: state.formData.sentiment,
            notes: state.formData.notes,
            followUpDate: state.formData.followUpDate,
            attachments: state.formData.attachments,
          })
        );
        state.toast = {
          type: "success",
          message: "Interaction logged successfully",
        };
        state.summary = summarizeRecentInteractions(state.recentInteractions);
        state.formData = buildInitialFormData();
        state.fieldMeta = {};
        state.validationErrors = {};
      })
      .addCase(submitInteraction.rejected, (state, action) => {
        state.loading.form = false;
        state.error = action.payload;
        state.toast = {
          type: "error",
          message: action.payload,
        };
      })
      .addCase(submitChatInteraction.pending, (state) => {
        state.loading.chat = true;
        state.error = null;
      })
      .addCase(submitChatInteraction.fulfilled, (state, action) => {
        state.loading.chat = false;
        const preview = derivePreviewFromChatResponse(
          action.payload,
          state.chatMessages[state.chatMessages.length - 1]?.text || ""
        );
        const isClarification = Boolean(action.payload?.data?.requires_clarification);
        const isLogIntent = action.payload?.intent === "log" && preview;

        state.chatMessages.push({
          id: `assistant-${Date.now()}`,
          role: "assistant",
          text:
            action.payload.message ||
            (isClarification
              ? "Please share a few more interaction details."
              : "Got it! I've logged this interaction."),
          preview: isLogIntent ? preview : null,
          recommendation: action.payload?.data?.recommendation || null,
        });
        state.aiSuggestions = action.payload?.data?.recommendation
          ? [action.payload.data.recommendation]
          : preview?.followUp
            ? [preview.followUp]
            : [];
        state.toast = null;
        if (isLogIntent) {
          const savedInteraction = action.payload?.data?.interaction;
          if (savedInteraction?.id) {
            state.recentInteractions = state.recentInteractions.filter(
              (item) => item.id !== savedInteraction.id
            );
            state.recentInteractions.unshift(
              mapInteractionToRecentItem(savedInteraction, {
                specialty: preview.specialty,
                interactionType: preview.interactionType,
                sentiment: preview.sentiment,
                notes: preview.notes,
                followUpDate: preview.followUpDate,
                attachments: preview.attachments,
              })
            );
          }
          state.summary = summarizeRecentInteractions(state.recentInteractions);
        }
      })
      .addCase(submitChatInteraction.rejected, (state, action) => {
        state.loading.chat = false;
        state.error = action.payload;
        state.toast = {
          type: "error",
          message: action.payload,
        };
      });
  },
});

export const {
  addUserChatMessage,
  applyAiPreviewToForm,
  dismissToast,
  resetForm,
  setValidationErrors,
  updateFormField,
} = crmSlice.actions;

export default crmSlice.reducer;
