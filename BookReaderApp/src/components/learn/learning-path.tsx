import { PathNode } from "./path-node";
import { UnitBanner } from "./unit-banner";
import type { SampleUnit } from "@/lib/sample-path";

/** Zig-zag horizontal offsets (px), repeated along the path. */
const ZIGZAG = [0, 44, 70, 44, 0, -44, -70, -44];

export function LearningPath({ units }: { units: SampleUnit[] }) {
  return (
    <div className="space-y-10">
      {units.map((unit, u) => (
        <section key={unit.title} aria-label={unit.title} className="space-y-10">
          <UnitBanner index={u + 1} title={unit.title} subtitle={unit.subtitle} tone={unit.tone} />
          <ol className="flex flex-col items-center gap-7 pt-4">
            {unit.nodes.map((node, i) => (
              <li key={i}>
                <PathNode {...node} tone={unit.tone} offset={ZIGZAG[i % ZIGZAG.length]} />
              </li>
            ))}
          </ol>
          {u < units.length - 1 && (
            <div className="flex items-center gap-3 text-sm font-bold text-muted-foreground">
              <span className="h-0.5 flex-1 rounded-full bg-border" />
              {units[u + 1]!.title}
              <span className="h-0.5 flex-1 rounded-full bg-border" />
            </div>
          )}
        </section>
      ))}
    </div>
  );
}
