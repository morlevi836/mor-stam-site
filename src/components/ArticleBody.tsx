// Renders an article body written in the admin, one block per line:
// "## " heading · "### " small heading · "> " quote · "- " list item · "! " highlighted tip · otherwise paragraph

export type Block =
  | { t: "h2" | "h3" | "quote" | "tip" | "p"; text: string; id?: string }
  | { t: "ul"; items: string[] };

export function parseBody(lines: string[]): Block[] {
  const out: Block[] = [];
  let h = 0;
  for (const raw of lines) {
    const l = raw.trim();
    if (!l) continue;
    if (l.startsWith("- ")) {
      const last = out.at(-1);
      if (last?.t === "ul") last.items.push(l.slice(2));
      else out.push({ t: "ul", items: [l.slice(2)] });
    } else if (l.startsWith("### ")) out.push({ t: "h3", text: l.slice(4) });
    else if (l.startsWith("## ")) out.push({ t: "h2", text: l.slice(3), id: `part-${++h}` });
    else if (l.startsWith("> ")) out.push({ t: "quote", text: l.slice(2) });
    else if (l.startsWith("! ")) out.push({ t: "tip", text: l.slice(2) });
    else out.push({ t: "p", text: l });
  }
  return out;
}

export function headings(lines: string[]) {
  return parseBody(lines).flatMap((b) => (b.t === "h2" ? [{ id: b.id!, text: b.text }] : []));
}

export default function ArticleBody({ lines }: { lines: string[] }) {
  const blocks = parseBody(lines);
  let firstP = true;
  return (
    <div className="prose-he">
      {blocks.map((b, i) => {
        switch (b.t) {
          case "ul":
            return (
              <ul key={i}>
                {b.items.map((it, j) => (
                  <li key={j}>{it}</li>
                ))}
              </ul>
            );
          case "h2":
            return (
              <h2 key={i} id={b.id} className="scroll-mt-28">
                {b.text}
              </h2>
            );
          case "h3":
            return <h3 key={i}>{b.text}</h3>;
          case "quote":
            return <blockquote key={i}>{b.text}</blockquote>;
          case "tip":
            return (
              <aside key={i} className="tip">
                <span aria-hidden="true">✦</span>
                <p>{b.text}</p>
              </aside>
            );
          default: {
            const lead = firstP;
            firstP = false;
            return (
              <p key={i} className={lead ? "lead" : undefined}>
                {b.text}
              </p>
            );
          }
        }
      })}
    </div>
  );
}
