"use client";

import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  Bold,
  Heading2,
  Heading3,
  Italic,
  List,
  ListOrdered,
  Pilcrow,
  Quote,
  Redo2,
  Undo2,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

const EMPTY = { type: "doc", content: [{ type: "paragraph" }] };

/**
 * Only the formats the reader renders are enabled, so what admins see is what
 * learners get. The JSON goes to the server in a hidden input and is
 * sanitized there again.
 */
const extensions = [
  StarterKit.configure({
    heading: { levels: [2, 3] },
    code: false,
    codeBlock: false,
    horizontalRule: false,
    strike: false,
    underline: false,
    link: false,
  }),
];

type Tool = {
  label: string;
  icon: LucideIcon;
  run: (e: Editor) => void;
  active?: (e: Editor) => boolean;
};

const TOOLS: Tool[] = [
  {
    label: "متن عادی",
    icon: Pilcrow,
    run: (e) => e.chain().focus().setParagraph().run(),
    active: (e) => e.isActive("paragraph") && !e.isActive("listItem") && !e.isActive("blockquote"),
  },
  {
    label: "تیتر",
    icon: Heading2,
    run: (e) => e.chain().focus().toggleHeading({ level: 2 }).run(),
    active: (e) => e.isActive("heading", { level: 2 }),
  },
  {
    label: "تیتر کوچک",
    icon: Heading3,
    run: (e) => e.chain().focus().toggleHeading({ level: 3 }).run(),
    active: (e) => e.isActive("heading", { level: 3 }),
  },
  {
    label: "پررنگ",
    icon: Bold,
    run: (e) => e.chain().focus().toggleBold().run(),
    active: (e) => e.isActive("bold"),
  },
  {
    label: "کج",
    icon: Italic,
    run: (e) => e.chain().focus().toggleItalic().run(),
    active: (e) => e.isActive("italic"),
  },
  {
    label: "فهرست",
    icon: List,
    run: (e) => e.chain().focus().toggleBulletList().run(),
    active: (e) => e.isActive("bulletList"),
  },
  {
    label: "فهرست شماره‌دار",
    icon: ListOrdered,
    run: (e) => e.chain().focus().toggleOrderedList().run(),
    active: (e) => e.isActive("orderedList"),
  },
  {
    label: "نقل قول",
    icon: Quote,
    run: (e) => e.chain().focus().toggleBlockquote().run(),
    active: (e) => e.isActive("blockquote"),
  },
  { label: "واگرد", icon: Undo2, run: (e) => e.chain().focus().undo().run() },
  { label: "از نو", icon: Redo2, run: (e) => e.chain().focus().redo().run() },
];

function Toolbar({ editor }: { editor: Editor }) {
  const active = useEditorState({
    editor,
    selector: ({ editor: e }) => TOOLS.map((t) => t.active?.(e) ?? false),
  });
  return (
    <div
      role="toolbar"
      aria-label="قالب‌بندی متن"
      className="sticky top-[calc(3.5rem+env(safe-area-inset-top))] z-10 flex flex-wrap gap-0.5 border-b bg-surface/95 p-1 backdrop-blur lg:top-0"
    >
      {TOOLS.map((tool, i) => {
        const Icon = tool.icon;
        return (
          <button
            key={tool.label}
            type="button"
            title={tool.label}
            aria-label={tool.label}
            aria-pressed={tool.active ? active[i] : undefined}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => tool.run(editor)}
            className={cn(
              "grid size-11 shrink-0 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-surface-sunken hover:text-foreground",
              active[i] && "bg-primary-soft text-primary-soft-foreground",
              i === 8 && "ms-auto",
            )}
          >
            <Icon className="size-5" />
          </button>
        );
      })}
    </div>
  );
}

export function RichTextEditor({
  name,
  initial,
  labelledBy,
  invalid,
}: {
  name: string;
  initial: unknown;
  labelledBy: string;
  invalid?: boolean;
}) {
  const start = (initial as { type?: string } | null)?.type === "doc" ? initial : EMPTY;
  const [json, setJson] = useState(() => JSON.stringify(start));
  const editor = useEditor({
    extensions,
    content: start as object,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: "prose-reader min-h-72 px-4 py-3 outline-none",
        dir: "rtl",
        role: "textbox",
        "aria-multiline": "true",
        "aria-labelledby": labelledBy,
      },
    },
    onUpdate: ({ editor: e }) => setJson(JSON.stringify(e.getJSON())),
  });

  return (
    <div
      className={cn(
        "rounded-lg border border-border-strong bg-surface focus-within:border-primary focus-within:ring-2 focus-within:ring-ring/30",
        invalid && "border-danger",
      )}
    >
      {editor ? <Toolbar editor={editor} /> : <div className="h-[3.25rem] border-b" />}
      <EditorContent editor={editor} />
      <input type="hidden" name={name} value={json} />
    </div>
  );
}
