export interface TocHeading {
  depth: 2 | 3;
  id: string;
  text: string;
}

function decodeBasicEntities(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ");
}

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function extractHeadingsAndAddIds(html: string): {
  html: string;
  headings: TocHeading[];
} {
  const headings: TocHeading[] = [];
  const usedIds = new Map<string, number>();

  const updatedHtml = html.replace(
    /<h([23])(\b[^>]*)>([\s\S]*?)<\/h\1>/gi,
    (_fullMatch, levelStr: string, attrs: string, innerHtml: string) => {
      const depth = Number(levelStr) as 2 | 3;
      const plainText = decodeBasicEntities(
        innerHtml.replace(/<[^>]+>/g, " ")
      )
        .replace(/\s+/g, " ")
        .trim();

      if (!plainText) {
        return `<h${depth}${attrs}>${innerHtml}</h${depth}>`;
      }

      const existingIdMatch = attrs.match(/\bid\s*=\s*["']([^"']+)["']/i);
      const rawBaseId = existingIdMatch?.[1] || slugifyHeading(plainText);
      const baseId =
        rawBaseId.replace(/[^a-zA-Z0-9_-]/g, "") ||
        `bagian-${headings.length + 1}`;

      const count = usedIds.get(baseId) ?? 0;
      usedIds.set(baseId, count + 1);
      const uniqueId = count === 0 ? baseId : `${baseId}-${count + 1}`;

      headings.push({
        depth,
        id: uniqueId,
        text: plainText,
      });

      const attrsWithoutId = attrs
        .replace(/\s*\bid\s*=\s*["'][^"']*["']/gi, "")
        .trim();
      const attrPrefix = attrsWithoutId ? ` ${attrsWithoutId}` : "";

      return `<h${depth} id="${uniqueId}"${attrPrefix}>${innerHtml}</h${depth}>`;
    }
  );

  return { html: updatedHtml, headings };
}
