import assert from "node:assert/strict";
import test from "node:test";

import { getNewsFieldsWithoutHindiText } from "../utils/newsLanguage.js";

test("news title and content both require Hindi text", () => {
  assert.deepEqual(
    getNewsFieldsWithoutHindiText({
      title: "City council approves the budget",
      description: "The council approved its annual budget.",
      content: "The full report will be published next week.",
    }),
    ["title", "content"]
  );
});

test("description does not need separate Hindi text", () => {
  assert.deepEqual(
    getNewsFieldsWithoutHindiText({
      title: "नगर परिषद ने बजट मंजूर किया",
      description: "The council approved its annual budget.",
      content: "पूरा विवरण अगले सप्ताह जारी होगा।",
    }),
    []
  );
});

test("Hindi edits take precedence without changing stored English text", () => {
  const news = {
    title: "City council approves the budget",
    description: "Council budget approved.",
    content: "The full report will be published next week.",
    translations: {
      en: {
        title: "City council approves the budget",
      },
      hi: {
        title: "नगर परिषद ने बजट मंजूर किया",
        description: "परिषद ने वार्षिक बजट मंजूर किया।",
        content: "पूरा विवरण अगले सप्ताह जारी होगा।",
      },
    },
  };
  const englishTitle = news.title;

  assert.deepEqual(getNewsFieldsWithoutHindiText(news), []);
  assert.equal(news.title, englishTitle);
});
