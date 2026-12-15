import { PRIMARY } from '../lib/motion';

/** Renders copy with light markup: **text** is highlighted, `text` is code. */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).filter(Boolean);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith('**')) return <span key={i} className="text-primary">{part.slice(2, -2)}</span>;
        if (part.startsWith('`')) return <code key={i} className="text-primary/80">{part.slice(1, -1)}</code>;
        return part;
      })}
    </>
  );
}

/** A title whose middle word is set in the serif italic accent. */
export function Accent({ value, color = false }: { value: { before: string; accent: string; after: string }; color?: boolean }) {
  return (
    <span style={color ? { color: PRIMARY } : undefined}>
      {value.before}
      {value.accent && <span className="font-serif italic">{value.accent}</span>}
      {value.after}
    </span>
  );
}
