// Browser-session flags for GM mode (sessionStorage, never the save).

const K = { auth: 'glfi.gm.auth', date: 'glfi.gm.date', unlock: 'glfi.gm.unlockAll' };

function ss(): Storage | null {
  try {
    return typeof sessionStorage !== 'undefined' ? sessionStorage : null;
  } catch {
    return null;
  }
}

export const gmSession = {
  get authed() {
    return ss()?.getItem(K.auth) === '1';
  },
  set authed(v: boolean) {
    v ? ss()?.setItem(K.auth, '1') : ss()?.removeItem(K.auth);
  },
  get dateOverride(): string | null {
    const v = ss()?.getItem(K.date);
    return v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null;
  },
  set dateOverride(v: string | null) {
    v ? ss()?.setItem(K.date, v) : ss()?.removeItem(K.date);
  },
  get unlockAll() {
    return ss()?.getItem(K.unlock) === '1';
  },
  set unlockAll(v: boolean) {
    v ? ss()?.setItem(K.unlock, '1') : ss()?.removeItem(K.unlock);
  },
};
