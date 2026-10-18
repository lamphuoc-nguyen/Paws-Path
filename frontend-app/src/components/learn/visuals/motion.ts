/**
 * Lesson drawings animate only under `@media (prefers-reduced-motion: no-preference)`. Players whose
 * device asks for less motion can still opt in with Settings → Game → "Always animate lessons
 * and scenes", which sets <html data-motion="on">. motionCss() copies each visual's motion rules so
 * they also apply inside the lesson's `.lesson-motion` box when that switch is on.
 */
const MEDIA = '@media (prefers-reduced-motion: no-preference)';
const SCOPE = ':root[data-motion="on"] .lesson-motion';

/** The inner text of every no-preference media block in `css`. */
function motionBlocks(css: string) {
  const blocks: string[] = [];
  let from = css.indexOf(MEDIA);
  while (from !== -1) {
    const open = css.indexOf('{', from);
    let depth = 1;
    let i = open + 1;
    for (; i < css.length && depth > 0; i++) {
      if (css[i] === '{') depth++;
      else if (css[i] === '}') depth--;
    }
    blocks.push(css.slice(open + 1, i - 1));
    from = css.indexOf(MEDIA, i);
  }
  return blocks;
}

/** `css` plus a copy of its motion rules scoped to the opt-in switch. */
export function motionCss(css: string) {
  const scoped = motionBlocks(css)
    .join('\n')
    .replace(/([^{}]+)\{([^{}]*)\}/g, (_, selectors: string, body: string) => {
      const list = selectors
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s) => `${SCOPE} ${s}`)
        .join(', ');
      return `${list} {${body}}\n`;
    });
  return `${css}\n${scoped}`;
}

/** Whether the player turned on "Always animate lesson drawings". */
export const motionForcedOn = () => typeof document !== 'undefined' && document.documentElement.dataset.motion === 'on';
