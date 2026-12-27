/* Every check becomes one record with a stable id, so three passes can be laid side by side. */
import { mkdirSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { ROOT } from './lib.mjs';
export const PASS = process.env.PASS || 'dev';
const git = (c) => execSync(`git ${c}`, { cwd: ROOT }).toString().trim();
export const BUILD = process.env.BUILD || `${git('rev-parse --short HEAD')}${git('status --porcelain -- pages src public vercel.json vite.config.js package.json') ? '+changes' : ''}`;

export function recorder(suite, method) {
  const list = [], ids = new Set();
  return {
    list,
    /** status: true/false, or one of PASS FAIL BLOCKED NOT_VERIFIED NOT_APPLICABLE */
    add({ id, status, finding = '', ...rest }) {
      if (ids.has(id)) throw new Error(`Two checks share the id ${id}`);
      ids.add(id);
      const s = status === true ? 'PASS' : status === false ? 'FAIL' : status;
      list.push({ id, ...rest, status: s, finding: finding || (s === 'PASS' ? 'As required' : ''), at: new Date().toISOString(), build: BUILD, method: rest.method || method });
    },
    save() {
      const dir = `${ROOT}/qa/data/${PASS}`;
      mkdirSync(dir, { recursive: true });
      writeFileSync(`${dir}/${suite}.json`, JSON.stringify(list));
      const by = {};
      list.forEach((r) => { by[r.status] = (by[r.status] || 0) + 1; });
      console.log(`${suite}: ${list.length} checks`, by);
      return list;
    },
  };
}
export const slug = (s) => s.toUpperCase().replace(/[^A-Z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
