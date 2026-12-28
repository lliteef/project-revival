import type { ReactNode } from "react";

const linkPattern = /<a\s+href=['"]([^'"]+)['"][^>]*>(.*?)<\/a>/g;

export function AnswerContent({ text }: { text: string }) {
  const content: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = linkPattern.exec(text)) !== null) {
    const url = match[1];
    const label = match[2];
    if (!url || !label) continue;
    if (match.index > lastIndex) content.push(text.slice(lastIndex, match.index));
    if (/^https?:\/\//.test(url)) {
      content.push(
        <a
          key={`${match.index}-${url}`}
          href={url}
          target="_blank"
          rel="noreferrer"
          className="font-medium text-primary underline decoration-primary/30 underline-offset-4 hover:decoration-primary"
        >
          {label}
        </a>,
      );
    } else {
      content.push(label);
    }
    lastIndex = match.index + match[0].length;
  }
  content.push(text.slice(lastIndex));

  return <div className="whitespace-pre-line leading-7">{content}</div>;
}
