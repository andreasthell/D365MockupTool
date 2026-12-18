import { ICONS, type IconName } from './icons';

/** En rad i en meny. `group` = rubrik som kan fällas ut (open = utfälld). */
export type MenuLine = { depth: number; text: string; icon: IconName | null; group: 'open' | 'closed' | null };

/**
 * Menytext, en rad per post:
 * - två mellanslag (eller tab) per indragsnivå
 * - "+ Text" = hopfälld grupp, "- Text" = utfälld grupp
 * - "[ikon] Text" = ikon framför (t.ex. [home], [star], [workspace])
 */
export const parseMenu = (s: string): MenuLine[] =>
  s
    .split('\n')
    .filter((l) => l.trim())
    .map((raw) => {
      const l = raw.replace(/\t/g, '  ');
      const depth = Math.floor((l.length - l.trimStart().length) / 2);
      let t = l.trim();
      let group: MenuLine['group'] = null;
      if (/^[+-]\s/.test(t)) {
        group = t[0] === '-' ? 'open' : 'closed';
        t = t.slice(2).trim();
      }
      let icon: IconName | null = null;
      const m = /^\[(\w+)\]\s*/.exec(t);
      if (m && m[1] in ICONS && m[1] !== 'none') {
        icon = m[1] as IconName;
        t = t.slice(m[0].length);
      }
      return { depth, text: t, icon, group };
    });
