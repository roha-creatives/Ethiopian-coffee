import type { CSSProperties, ElementType } from "react";

type SplitTextProps = {
  text: string;
  /** Heading level or element for the accessible copy. */
  as?: ElementType;
  className?: string;
  /** Extra delay before the first character (lightshiprv.com staggers its title lines). */
  delay?: number;
  id?: string;
};

// lightshiprv.com's split headline: screen readers get the plain text, the visible copy is
// split into words (each a mask) and characters that rise into place one after another once
// the heading scrolls into view (see [data-anim-text] in app/globals.css).
export default function SplitText({ text, as: Tag = "h2", className = "", delay = 0, id }: SplitTextProps) {
  let charIndex = 0;
  const words = text.split(" ");
  return (
    <Tag id={id} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="block text-balance" data-anim-text style={{ "--extra-delay": `${delay}s` } as CSSProperties}>
        {words.map((word, w) => (
          <span key={w}>
            <span data-word className="inline-block whitespace-nowrap">
              {[...word].map((char) => (
                <span key={charIndex} data-char style={{ "--char-index": charIndex++ } as CSSProperties}>
                  {char}
                </span>
              ))}
            </span>
            {w < words.length - 1 && " "}
          </span>
        ))}
      </span>
    </Tag>
  );
}
