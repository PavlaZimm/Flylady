import Link from "next/link";

const isSafeExternalUrl = (href: string) => {
  try {
    const parsed = new URL(href);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
};

/** Bezpečné vykreslení textu s Markdown odkazy [text](/url) nebo [text](https://...). */
export function RichText({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\))/g);
  return (
    <>
      {parts.map((part, index) => {
        const match = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (!match) return part;
        const [, label, href] = match;
        if (href.startsWith("/") && !href.startsWith("//")) {
          return (
            <Link key={index} href={href} className="font-medium underline underline-offset-2">
              {label}
            </Link>
          );
        }
        if (isSafeExternalUrl(href)) {
          return (
            <a key={index} href={href} className="underline underline-offset-2" target="_blank" rel="noopener noreferrer">
              {label}
            </a>
          );
        }
        return label;
      })}
    </>
  );
}
