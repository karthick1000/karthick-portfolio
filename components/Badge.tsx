const labels: Record<string, string> = {
  production: "Production",
  prototype: "Prototype",
  research: "R&D",
  team: "Team work",
  built: "Shipping",
  learning: "In progress",
};

// Status is carried by shape (solid / outlined / dashed) and by text, never by colour alone.
export function Badge({ kind }: { kind: string }) {
  return (
    <span className={`badge badge-${kind}`}>
      <span>{labels[kind] ?? kind}</span>
    </span>
  );
}
