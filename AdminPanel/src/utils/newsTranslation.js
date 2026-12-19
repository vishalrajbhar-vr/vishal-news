export const getLocalizedNewsField = (news, field, language) => {
  const translatedValue = news?.translations?.[language]?.[field];

  if (typeof translatedValue === "string" && translatedValue.trim()) {
    return translatedValue;
  }

  const originalValue = news?.[field];

  return typeof originalValue === "string" ? originalValue : "";
};
