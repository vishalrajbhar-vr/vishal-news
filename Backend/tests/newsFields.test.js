import assert from "node:assert/strict";
import test from "node:test";

import {
  isValidNewsSlug,
  parseNewsKeywords,
  parseNewsTags,
} from "../utils/newsFields.js";

test("news slugs accept URL-safe words but not full links", () => {
  assert.equal(isValidNewsSlug("local-news-update-2026"), true);
  assert.equal(isValidNewsSlug("https://news.example/story"), false);
  assert.equal(isValidNewsSlug("Local News"), false);
});

test("news tags are trimmed and de-duplicated without case sensitivity", () => {
  assert.deepEqual(parseNewsTags("local news, Politics, politics"), {
    tags: ["local news", "Politics"],
  });
});

test("keywords are optional and normalized when provided", () => {
  assert.deepEqual(parseNewsKeywords(undefined), {
    keywords: [],
  });
  assert.deepEqual(parseNewsKeywords("election results, Crime, crime"), {
    keywords: ["election results", "Crime"],
  });
});

test("news tags reject invalid JSON and more than twenty entries", () => {
  assert.equal(parseNewsTags("[invalid").error, "News tags must be valid JSON.");
  assert.ok(parseNewsTags(Array(21).fill("tag")).error);
});

test("invalid keyword input is rejected without making it mandatory", () => {
  assert.equal(
    parseNewsKeywords("[invalid").error,
    "News keywords must be valid JSON."
  );
  assert.ok(parseNewsKeywords(Array(21).fill("keyword")).error);
});
