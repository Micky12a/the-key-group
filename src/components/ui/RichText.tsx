/** Rendu minimal pour les textes éditables : "## Titre", "- puce", paragraphes séparés par une ligne vide. */
export default function RichText({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}|\n(?=## )/).map((b) => b.trim()).filter(Boolean);
  return (
    <div className="prose-kg">
      {blocks.map((b, i) => {
        if (b.startsWith("## ")) {
          const [head, ...rest] = b.split("\n");
          return (
            <div key={i}>
              <h2>{head.slice(3)}</h2>
              {rest.length > 0 && <Lines lines={rest} />}
            </div>
          );
        }
        return <Lines key={i} lines={b.split("\n")} />;
      })}
    </div>
  );
}

function Lines({ lines }: { lines: string[] }) {
  if (lines.every((l) => l.startsWith("- "))) {
    return <ul>{lines.map((l, i) => <li key={i}>{l.slice(2)}</li>)}</ul>;
  }
  return <p>{lines.map((l, i) => <span key={i}>{l}{i < lines.length - 1 && <br />}</span>)}</p>;
}
