import { toast } from "react-toastify";

const containsHindi = (message) =>
  typeof message === "string" && /[\u0900-\u097F]/u.test(message);

export const englishUiMessage = (message, fallback) => {
  if (typeof message !== "string" || !message.trim() || containsHindi(message)) {
    return fallback;
  }

  return message;
};

export const showSuccessToast = (message, fallback = "Action completed successfully.") =>
  toast.success(englishUiMessage(message, fallback));

export const showErrorToast = (message, fallback = "Something went wrong. Please try again.") =>
  toast.error(englishUiMessage(message, fallback));
