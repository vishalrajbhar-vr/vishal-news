const HINDI_LETTER_PATTERN =
  /[\u0904-\u0939\u0958-\u0961\u0972-\u097f]/u;

export const getNewsFieldsWithoutHindiText = (news) =>
  ["title", "content"].filter((field) => {
    const hindiText = news?.translations?.hi?.[field];
    const text =
      typeof hindiText === "string" && hindiText.trim()
        ? hindiText
        : news?.[field];

    return !HINDI_LETTER_PATTERN.test(String(text || ""));
  });
