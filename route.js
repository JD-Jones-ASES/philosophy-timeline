export function parseHash(hash) {
  const raw = String(hash || "#/").replace(/^#/, "") || "/";

  if (raw === "stage") {
    return { parts: [], query: {}, scroll: "stage" };
  }

  const letterMatch = raw.match(/^letter-([A-Za-z])$/i);
  if (letterMatch) {
    const letter = letterMatch[1].toUpperCase();
    return { parts: ["people"], query: { letter }, scroll: `people-${letter}` };
  }

  const [pathPart, queryPart = ""] = raw.split("?");
  const parts = pathPart.split("/").filter(Boolean);
  const query = Object.fromEntries(new URLSearchParams(queryPart));
  const letter = String(query.letter || "").toUpperCase();
  return {
    parts,
    query,
    scroll: letter ? `people-${letter}` : null
  };
}

export function letterId(letter) {
  return `people-${String(letter).toUpperCase()}`;
}
