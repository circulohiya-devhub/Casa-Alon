import { Fragment, type CSSProperties } from "react";

// Splits text into masked pieces that slide up into view when their parent
// (marked data-reveal) scrolls into view. See "Scroll motion" in globals.css.

type Vars = CSSProperties & Record<`--${string}`, string | number>;

// Word by word, for headings. `delay` (ms) holds the whole line back.
export function Words({ text, delay = 0 }: { text: string; delay?: number }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((word, i) => (
        <Fragment key={i}>
          <span className="mask">
            <span style={{ "--i": i, "--d": `${delay}ms` } as Vars}>{word}</span>
          </span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </>
  );
}

// Letter by letter, for the wordmark. The parent gets an aria-label, since
// some screen readers would otherwise spell the name out.
export function Letters({ text }: { text: string }) {
  let n = 0;
  const words = text.split(" ");
  return (
    <span aria-hidden="true">
      {words.map((word, w) => (
        <Fragment key={w}>
          {Array.from(word).map((ch, c) => (
            <span className="mask" key={c}>
              <span style={{ "--i": n++ } as Vars}>{ch}</span>
            </span>
          ))}
          {w < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </span>
  );
}

// Style helper for a reveal delay, e.g. style={delay(200)}.
export function delay(ms: number): Vars {
  return { "--d": `${ms}ms` };
}
