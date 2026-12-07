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
