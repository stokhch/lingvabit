// Общий реестр иллюстраций всех троп. У каждого набора свои рисунки (PICS) и своя рамка-фон (FRAME).
// id рисунков уникальны между наборами, поэтому карточка урока просто пишет pic: 'heart' или pic: 'comet'.
import * as SKY from '../astro/art.js';
import * as SAFE from '../safe/art.js';
import * as BODY from '../body/art.js';
import * as TECH from '../tech/art.js';
import * as MONEY from '../money/art.js';
import * as DINO from '../dino/art.js';
import * as AID from '../aid/art.js';
import * as CRIT from '../crit/art.js';
import * as EN from '../en/art.js';
import * as LEARN from '../learn/art.js';

const SETS = [SKY, SAFE, BODY, TECH, MONEY, DINO, AID, CRIT, EN, LEARN];
const find = id => { for (const s of SETS) if (s.PICS[id]) return [s, s.PICS[id]]; return [null, null]; };

export const ALL_ART_IDS = SETS.flatMap(s => Object.keys(s.PICS));
export const artTitle = id => find(id)[1]?.t || '';
export function artFor(id, cls = '') {
  const [set, p] = find(id);
  if (!p) return '';
  return `<svg class="sky-art ${cls}" viewBox="0 0 120 120" role="img" aria-label="${p.t}">${set.FRAME}${p.svg()}</svg>`;
}
export const artFigure = id => find(id)[1] ? `<figure class="sky-fig">${artFor(id)}<figcaption>${artTitle(id)}</figcaption></figure>` : '';
export const galleryHtml = ids => ids?.length ? `<div class="sky-gallery">${ids.map(artFigure).join('')}</div>` : '';
