/**
 * Rich text is stored as editor JSON (ProseMirror/Tiptap shape), so the admin
 * editor in phase 3 can read and write it as is. Only the node types below are
 * rendered; anything else is ignored, and text is never interpreted as HTML.
 */
export type RichMark = { type: "bold" | "italic" };
export type RichInline = { type: "text"; text: string; marks?: RichMark[] };
export type RichNode =
  | { type: "paragraph"; content?: RichInline[] }
  | { type: "heading"; attrs: { level: 2 | 3 }; content?: RichInline[] }
  | { type: "bulletList"; content: { type: "listItem"; content: RichNode[] }[] }
  | { type: "blockquote"; content: RichNode[] };
export type RichDoc = { type: "doc"; content: RichNode[] };

/** `**bold**` spans inside one line. */
function inline(line: string): RichInline[] {
  return line
    .split(/(\*\*[^*]+\*\*)/)
    .filter(Boolean)
    .map((part) =>
      part.startsWith("**") && part.endsWith("**") && part.length > 4
        ? { type: "text", text: part.slice(2, -2), marks: [{ type: "bold" }] }
        : { type: "text", text: part },
    );
}

/**
 * Builds a document from a tiny Markdown subset, for seed content and imports:
 * blank-line separated paragraphs, `## ` headings, `- ` bullets, `> ` quotes, `**bold**`.
 */
export function richTextFromMarkdown(md: string): RichDoc {
  const content: RichNode[] = [];
  const blocks = md
    .trim()
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);

  for (const block of blocks) {
    const lines = block.split("\n").map((l) => l.trim());
    if (lines.every((l) => l.startsWith("- "))) {
      content.push({
        type: "bulletList",
        content: lines.map((l) => ({
          type: "listItem",
          content: [{ type: "paragraph", content: inline(l.slice(2)) }],
        })),
      });
    } else if (lines.every((l) => l.startsWith(">"))) {
      const text = lines.map((l) => l.replace(/^>\s?/, "")).join(" ");
      content.push({ type: "blockquote", content: [{ type: "paragraph", content: inline(text) }] });
    } else if (lines.length === 1 && lines[0]!.startsWith("## ")) {
      content.push({ type: "heading", attrs: { level: 2 }, content: inline(lines[0]!.slice(3)) });
    } else {
      content.push({ type: "paragraph", content: inline(lines.join(" ")) });
    }
  }
  return { type: "doc", content };
}

/** Plain-text projection, for search, excerpts and reading-time estimates. */
export function richTextToPlain(doc: RichDoc | null | undefined): string {
  const walk = (nodes: readonly unknown[] | undefined): string[] =>
    (nodes ?? []).flatMap((n) => {
      const node = n as { type?: string; text?: string; content?: unknown[] };
      if (node.type === "text") return [node.text ?? ""];
      const inner = walk(node.content).join("");
      return node.type === "paragraph" || node.type === "heading" ? [inner + "\n"] : [inner];
    });
  return walk(doc?.content).join("").trim();
}
