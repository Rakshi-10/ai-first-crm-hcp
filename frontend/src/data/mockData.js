export const hcpOptions = [
  "Dr. Sharma",
  "Dr. Mehta",
  "Dr. Rao",
  "Dr. Iyer",
  "Dr. Kapoor",
];

export const specialtyOptions = [
  "Cardiology",
  "Endocrinology",
  "Neurology",
  "Oncology",
  "General Medicine",
];

export const interactionTypeOptions = ["Visit", "Call", "Webinar"];

export const productOptions = [
  "CardioX",
  "DiaSure",
  "NeuroLex",
  "OncoPrime",
  "RespiraOne",
];

export const recentInteractionSamples = [];

export const initialChatMessages = [
  {
    id: "assistant-welcome",
    role: "assistant",
    text:
      "Hello! I'm your HCP CRM assistant. I can log interactions, edit records, show history, generate summaries, and suggest the next best action for field representatives.",
  },
];

export const suggestedQuestions = [
  "Log an interaction with Dr. Rao for CardioX. He asked for samples.",
  "Edit interaction 2 and change the sentiment to neutral.",
  "Show me my recent interaction history.",
  "Summarize the meetings logged so far.",
  "Suggest the next best action after my last meeting.",
];
