/*
 * دسترسی امن به حافظه‌ی مرورگر.
 *
 * در بعضی محیط‌ها (آی‌فریم sandbox، حالت ناشناس سافاری، حالت مسدود کردن کوکی)
 * خواندن `localStorage` استثنا می‌دهد و کل اپ سفید می‌شود. این‌جا اگر مرورگر
 * اجازه نداد، به یک حافظه‌ی موقت در رم سقوط می‌کنیم تا سایت همچنان کار کند.
 */

const memory = new Map();
const removedKeys=new Set();

const probe = () => {
  try {
    const key = '__geokala_probe__';
    window.localStorage.setItem(key, '1');
    window.localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
};

const canUse = typeof window !== 'undefined' && probe();

export const storage = {
  get(key) {
    if(removedKeys.has(key)){try{if(canUse)window.localStorage.removeItem(key);}catch{}return null;}
    try {
      if(!canUse)return memory.get(key)??null;
      const value=window.localStorage.getItem(key);
      if(value===null)memory.delete(key);else memory.set(key,value);
      return value;
    } catch {
      return memory.get(key) ?? null;
    }
  },
  set(key, value) {
    removedKeys.delete(key);
    memory.set(key,String(value));
    try {
      if (canUse) window.localStorage.setItem(key, value);
      else memory.set(key, value);
    } catch {
      memory.set(key, value);
    }
  },
  remove(key) {
    removedKeys.add(key);
    memory.delete(key);
    try {
      if (canUse) window.localStorage.removeItem(key);
      else memory.delete(key);
    } catch {
      memory.delete(key);
    }
  },
};

export const getToken = () => {const raw=storage.get('token');if(typeof raw!=='string')return '';let value=raw.trim();if(value.startsWith('\"'))try{const parsed=JSON.parse(value);if(typeof parsed==='string')value=parsed;}catch{}value=value.replace(/^Bearer\s+/i,'').trim();return ['null','undefined'].includes(value)?'':value;};

export const getUser = () => {
  try {
    return JSON.parse(storage.get('user'));
  } catch {
    return null;
  }
};

export const setAuth = (token, user) => {
  storage.set('token', token);
  storage.set('user', JSON.stringify(user));
};

export const clearAuth = () => {
  storage.remove('token');
  storage.remove('user');
};

export const authHeaders = () => {const token=getToken();return {headers:token?{Authorization:`Bearer ${token}`}:{}};};

export const readList = (key) => {
  try {
    const value = JSON.parse(storage.get(key) || '[]');
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
};

export const writeList = (key, list) => storage.set(key, JSON.stringify(list));
