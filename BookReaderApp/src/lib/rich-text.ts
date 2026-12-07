/**
 * Rich text is stored as editor JSON (ProseMirror/Tiptap shape), so the admin
 * editor in phase 3 can read and write it as is. Only the node types below are
 * rendered; anything else is ignored, and text is never interpreted as HTML.
 */
export type RichMark = { type: "bold" | "italic" };
export type RichInline = { type: "text"; text: string; marks?: RichMark[] } | { type: "hardBreak" };
export type RichListItem = { type: "listItem"; content: RichNode[] };
export type RichNode =
  | { type: "paragraph"; content?: RichInline[] }
  | { type: "heading"; attrs: { level: 2 | 3 }; content?: RichInline[] }
  | { type: "bulletList"; content: RichListItem[] }
  | { type: "orderedList"; content: RichListItem[] }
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
      if (node.type === "hardBreak") return ["\n"];
      const inner = walk(node.content).join("");
      return node.type === "paragraph" || node.type === "heading" ? [inner + "\n"] : [inner];
    });
  return walk(doc?.content).join("").trim();
}

// ---------------------------------------------------------------------------
// Sanitizing editor input
// ---------------------------------------------------------------------------

const MAX_TEXT = 20_000;
type Raw = { type?: unknown; text?: unknown; content?: unknown; marks?: unknown; attrs?: unknown };
const asNodes = (v: unknown): Raw[] =>
  Array.isArray(v) ? v.filter((n): n is Raw => typeof n === "object" && n !== null) : [];

function cleanInline(nodes: unknown): RichInline[] {
  return asNodes(nodes).flatMap((n): RichInline[] => {
    if (n.type === "hardBreak") return [{ type: "hardBreak" }];
    if (n.type !== "text" || typeof n.text !== "string" || n.text.length === 0) return [];
    const marks = asNodes(n.marks)
      .map((m) => m.type)
      .filter((t): t is RichMark["type"] => t === "bold" || t === "italic")
      .map((type) => ({ type }));
    const text = n.text.slice(0, MAX_TEXT);
    return [marks.length ? { type: "text", text, marks } : { type: "text", text }];
  });
}

function cleanBlocks(nodes: unknown, depth = 0): RichNode[] {
  if (depth > 6) return [];
  return asNodes(nodes).flatMap((n): RichNode[] => {
    switch (n.type) {
      case "paragraph":
        return [{ type: "paragraph", content: cleanInline(n.content) }];
      case "heading": {
        const level = (n.attrs as { level?: unknown } | undefined)?.level === 3 ? 3 : 2;
        return [{ type: "heading", attrs: { level }, content: cleanInline(n.content) }];
      }
      case "bulletList":
      case "orderedList": {
        const items = asNodes(n.content)
          .filter((li) => li.type === "listItem")
          .map((li) => ({ type: "listItem" as const, content: cleanBlocks(li.content, depth + 1) }))
          .filter((li) => li.content.length > 0);
        return items.length ? [{ type: n.type, content: items }] : [];
      }
      case "blockquote": {
        const content = cleanBlocks(n.content, depth + 1);
        return content.length ? [{ type: "blockquote", content }] : [];
      }
      default:
        return [];
    }
  });
}

/**
 * Keeps only the node types and marks the reader renders, so whatever an
 * editor (or a forged request) sends, the stored document is well-formed.
 */
export function sanitizeRichDoc(input: unknown): RichDoc {
  const doc = typeof input === "object" && input !== null ? (input as Raw) : {};
  return { type: "doc", content: doc.type === "doc" ? cleanBlocks(doc.content) : [] };
}
