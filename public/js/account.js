// Аккаунт: вход и регистрация на сервере Лингвабита (а через него — аккаунтом Лингвы, если так настроено).
// Без входа всё работает как раньше: прогресс в браузере. После входа прогресс объединяется и
// сохраняется на сервере при каждом изменении (с небольшой задержкой).
import { store, mergeStates, emptyState } from './store.js';

const TOKEN = 'lingvabit.token', USER = 'lingvabit.user';
const ls = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} }, del: k => { try { localStorage.removeItem(k); } catch {} } };

export const account = {
  config: null,
  get token() { return ls.get(TOKEN); },
  get user() { try { return JSON.parse(ls.get(USER)); } catch { return null; } },
  async api(method, path, body) {
    const r = await fetch(path, { method, headers: { 'content-type': 'application/json', ...(this.token ? { authorization: 'Bearer ' + this.token } : {}) }, body: body ? JSON.stringify(body) : undefined });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(data.error || 'Сервер недоступен'), { status: r.status });
    return data;
  },
  // Есть ли на этом сайте аккаунты (на статической демо-странице сервера нет)
  async loadConfig() {
    if (this.config) return this.config;
    try { const r = await fetch('/api/config'); this.config = r.ok ? await r.json() : { accounts: false }; }
    catch { this.config = { accounts: false }; }
    if (!this.config.accounts) this.config = { accounts: false };
    return this.config;
  },
  async enter(kind, form) {
    const r = await this.api('POST', kind === 'register' ? '/api/register' : '/api/login', form);
    ls.set(TOKEN, r.token); ls.set(USER, JSON.stringify(r.user));
    await this.pull();
    return r.user;
  },
  // Забрать прогресс с сервера и объединить с тем, что в браузере
  async pull() {
    const { state } = await this.api('GET', '/api/state');
    const local = store.state;
    const hasLocal = local && (local.xp > 0 || Object.keys(local.done || {}).length || Object.keys(local.kids || {}).length);
    store.state = state ? { ...emptyState(), ...(hasLocal ? mergeStates(state, local) : state) } : local;
    store.state.stats = { ...emptyState().stats, ...(store.state.stats || {}) };
    store.save();
    await this.push();
  },
  async push() {
    if (!this.token) return;
    try { await this.api('PUT', '/api/state', { state: store.state }); }
    catch (e) { if (e.status === 401) this.forget(); }
  },
  forget() { ls.del(TOKEN); ls.del(USER); },
  async logout() {
    try { await this.api('POST', '/api/logout'); } catch {}
    this.forget();
  }
};

// Каждое сохранение прогресса отправляется на сервер (не чаще раза в 2 секунды)
let timer = null;
const save = store.save.bind(store);
store.save = function () { save(); if (account.token) { clearTimeout(timer); timer = setTimeout(() => account.push(), 2000); } };
