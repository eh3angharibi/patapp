import { describe, expect, it } from "vitest";
import { richTextFromMarkdown, richTextToPlain } from "./rich-text";

describe("rich text", () => {
  it("builds paragraphs, headings, lists, quotes and bold spans", () => {
    const doc = richTextFromMarkdown(
      "## عنوان\n\nبند **مهم** اول\nادامه\n\n- یک\n- دو\n\n> نقل قول",
    );
    expect(doc.content.map((n) => n.type)).toEqual([
      "heading",
      "paragraph",
      "bulletList",
      "blockquote",
    ]);
    expect(doc.content[1]).toEqual({
      type: "paragraph",
      content: [
        { type: "text", text: "بند " },
        { type: "text", text: "مهم", marks: [{ type: "bold" }] },
        { type: "text", text: " اول ادامه" },
      ],
    });
  });

  it("projects to plain text", () => {
    const doc = richTextFromMarkdown("## عنوان\n\nمتن\n\n- یک\n- دو");
    expect(richTextToPlain(doc)).toBe("عنوان\nمتن\nیک\nدو");
    expect(richTextToPlain(null)).toBe("");
  });
});

describe("sanitizeRichDoc", () => {
  it("keeps supported nodes and drops everything else", async () => {
    const { sanitizeRichDoc } = await import("./rich-text");
    const doc = sanitizeRichDoc({
      type: "doc",
      content: [
        { type: "heading", attrs: { level: 1 }, content: [{ type: "text", text: "T" }] },
        {
          type: "paragraph",
          content: [
            {
              type: "text",
              text: "a",
              marks: [{ type: "bold" }, { type: "link", attrs: { href: "javascript:x" } }],
            },
            { type: "hardBreak" },
            { type: "image", attrs: { src: "x" } },
            { type: "text", text: "" },
          ],
        },
        { type: "codeBlock", content: [{ type: "text", text: "x" }] },
        {
          type: "orderedList",
          content: [
            {
              type: "listItem",
              content: [{ type: "paragraph", content: [{ type: "text", text: "1" }] }],
            },
            { type: "bogus" },
          ],
        },
        { type: "bulletList", content: [] },
        "junk",
      ],
    });
    expect(doc).toEqual({
      type: "doc",
      content: [
        { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "T" }] },
        {
          type: "paragraph",
          content: [{ type: "text", text: "a", marks: [{ type: "bold" }] }, { type: "hardBreak" }],
        },
        {
          type: "orderedList",
          content: [
            {
              type: "listItem",
              content: [{ type: "paragraph", content: [{ type: "text", text: "1" }] }],
            },
          ],
        },
      ],
    });
  });

  it("returns an empty doc for garbage", async () => {
    const { sanitizeRichDoc } = await import("./rich-text");
    expect(sanitizeRichDoc("x")).toEqual({ type: "doc", content: [] });
    expect(sanitizeRichDoc({ type: "paragraph" })).toEqual({ type: "doc", content: [] });
  });
});
