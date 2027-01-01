// Все тропы (курсы) Лингвабита. У каждой свои разделы; id разделов уникальны между курсами,
// поэтому прогресс и карточки повторения хранятся в общих объектах без путаницы.
import { COURSE, SOON } from './postgres.js';
import { ORACLE_COURSE } from './oracle.js';
import { GIT_COURSE } from './git.js';
import { PROXMOX_COURSE } from './proxmox.js';
import { PYTHON_COURSE } from './python.js';
import { AI_COURSE } from './ai.js';
import { ROBOTICS_COURSE } from './robotics.js';
import { WEB_COURSE } from './web.js';
import { ASTRO_COURSE } from './astro.js';
import { SAFE_COURSE } from './safe.js';
import { JS_COURSE } from './js.js';
import { LINUX_COURSE } from './linux.js';
import { BODY_COURSE } from './body.js';
import { MONEY_COURSE } from './money.js';
import { DINO_COURSE } from './dino.js';
import { AID_COURSE } from './aid.js';
import { CRIT_COURSE } from './crit.js';
import { EN_COURSE } from './en.js';
import { LEARN_COURSE } from './learn.js';
import { AGENTS_COURSE } from './agents.js';
import { DOCKER_COURSE } from './docker.js';
import { SEC_COURSE } from './sec.js';
import { PYX_COURSE } from './pyx.js';
import { ENERGY_COURSE } from './energy.js';
import { FACTS } from './facts.js';

export const COURSES = [COURSE, ORACLE_COURSE, GIT_COURSE, PROXMOX_COURSE, PYTHON_COURSE, AI_COURSE, ROBOTICS_COURSE, WEB_COURSE, ASTRO_COURSE, SAFE_COURSE, JS_COURSE, LINUX_COURSE, BODY_COURSE, MONEY_COURSE, DINO_COURSE, AID_COURSE, CRIT_COURSE, EN_COURSE, LEARN_COURSE, AGENTS_COURSE, DOCKER_COURSE, SEC_COURSE, PYX_COURSE, ENERGY_COURSE];
// Быстрые курсы (fast): короткие уроки без лишних шагов
for (const c of COURSES) if (c.fast) for (const u of c.units) u.fast = true;
// Необычные факты из facts.js — последним абзацем теории раздела (если в разделе его ещё нет)
for (const c of COURSES) for (const u of c.units) if (FACTS[u.id] && !u.theory.some(t => t.includes('Необычный факт'))) u.theory = [...u.theory, `**Необычный факт:** ${FACTS[u.id]}`];
export { SOON };
export const courseById = id => COURSES.find(c => c.id === id) || COURSES[0];
// Курс, к которому относится карточка повторения (uid вида «unitId:index»)
export const courseOfUid = uid => COURSES.find(c => c.units.some(u => uid.startsWith(u.id + ':')));
