import type { ReactNode } from "react";
import type { RichDoc, RichInline, RichNode } from "@/lib/rich-text";

function Inline({ nodes }: { nodes?: RichInline[] }) {
  return (
    <>
      {(nodes ?? []).map((n, i) => {
        if (n.type !== "text") return null;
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

function Block({ node }: { node: RichNode }) {
  switch (node.type) {
    case "paragraph":
      return (
        <p>
          <Inline nodes={node.content} />
        </p>
      );
    case "heading":
      return (
        <h2>
          <Inline nodes={node.content} />
        </h2>
      );
    case "bulletList":
      return (
        <ul>
          {node.content.map((li, i) => (
            <li key={i}>
              {li.content.map((child, j) =>
                child.type === "paragraph" ? (
                  <Inline key={j} nodes={child.content} />
                ) : (
                  <Block key={j} node={child} />
                ),
              )}
            </li>
          ))}
        </ul>
      );
    case "blockquote":
      return (
        <blockquote>
          {node.content.map((child, i) => (
            <Block key={i} node={child} />
          ))}
        </blockquote>
      );
    default:
      return null;
  }
}

/** Renders stored editor JSON. Unknown nodes are skipped; text is never parsed as HTML. */
export function RichText({ doc }: { doc: unknown }) {
  const content = (doc as RichDoc | null)?.content;
  if (!Array.isArray(content)) return null;
  return (
    <div className="prose-reader">
      {content.map((node, i) => (
        <Block key={i} node={node} />
      ))}
    </div>
  );
}
