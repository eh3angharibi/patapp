import type { ReactNode } from "react";
import type { RichInline, RichListItem, RichNode } from "@/lib/rich-text";
import { sanitizeRichDoc } from "@/lib/rich-text";

function Inline({ nodes }: { nodes?: RichInline[] }) {
  return (
    <>
      {(nodes ?? []).map((n, i) => {
        if (n.type === "hardBreak") return <br key={i} />;
        let el: ReactNode = n.text;
        for (const m of n.marks ?? []) {
          if (m.type === "bold") el = <strong className="font-black">{el}</strong>;
          if (m.type === "italic") el = <em>{el}</em>;
        }
        return <span key={i}>{el}</span>;
      })}
    </>
  );
}

function Items({ items }: { items: RichListItem[] }) {
  return items.map((li, i) => (
    <li key={i}>
      {li.content.map((child, j) =>
        child.type === "paragraph" ? (
          <Inline key={j} nodes={child.content} />
        ) : (
          <Block key={j} node={child} />
        ),
      )}
    </li>
  ));
}

function Block({ node }: { node: RichNode }) {
  switch (node.type) {
    case "paragraph":
      return (
        <p>
          <Inline nodes={node.content} />
        </p>
      );
    case "heading":
      return node.attrs.level === 3 ? (
        <h3>
          <Inline nodes={node.content} />
        </h3>
      ) : (
        <h2>
          <Inline nodes={node.content} />
        </h2>
      );
    case "bulletList":
      return (
        <ul>
          <Items items={node.content} />
        </ul>
      );
    case "orderedList":
      return (
        <ol>
          <Items items={node.content} />
        </ol>
      );
    case "blockquote":
      return (
        <blockquote>
          {node.content.map((child, i) => (
            <Block key={i} node={child} />
          ))}
        </blockquote>
      );
  }
}

/** Renders stored editor JSON. It is sanitized again here; text is never parsed as HTML. */
export function RichText({ doc }: { doc: unknown }) {
  const { content } = sanitizeRichDoc(doc);
  return (
    <div className="prose-reader">
      {content.map((node, i) => (
        <Block key={i} node={node} />
      ))}
    </div>
  );
}
