// Все тропы (курсы) Лингвабита. У каждой свои разделы; id разделов уникальны между курсами,
// поэтому прогресс и карточки повторения хранятся в общих объектах без путаницы.
import { COURSE, SOON } from './postgres.js';
import { ORACLE_COURSE } from './oracle.js';

export const COURSES = [COURSE, ORACLE_COURSE];
export { SOON };
export const courseById = id => COURSES.find(c => c.id === id) || COURSES[0];
// Курс, к которому относится карточка повторения (uid вида «unitId:index»)
export const courseOfUid = uid => COURSES.find(c => c.units.some(u => uid.startsWith(u.id + ':')));
