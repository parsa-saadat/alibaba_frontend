import { t as translateText } from '../i18n/runtime.js';
import axios from 'axios';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { toast } from 'react-toastify';
import {
  getToken,
  getUser,
  setAuth,
  clearAuth,
  authHeaders,
  readList,
  writeList,
} from '../utils/helpers/storage';
import { API } from '../config/api';

/*
 * دسترسی امن به حافظه‌ی مرورگر؛ در آی‌فریم sandbox یا حالت ناشناس، خواندن
 * localStorage استثنا می‌دهد. این‌جا اگر مرورگر اجازه نداد، از حافظه‌ی رم
 * استفاده می‌کنیم تا اپ سفید نشود. (بدون ایمپورت تازه؛ وابستگی اضافه نمی‌خواهد)
 */
const memoryStore = new Map();
const storeGet = (key) => {
  try {
    const value = window.localStorage.getItem(key);
    return value ?? memoryStore.get(key) ?? null;
  } catch {
    return memoryStore.get(key) ?? null;
  }
};
const storeSet = (key, value) => {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    memoryStore.set(key, value);
  }
};

/* بررسی دوره‌ای توکن با سرور: هر ۶ ساعت */
const SESSION_CHECK_MS = 6 * 60 * 60 * 1000;
const LAST_CHECK_KEY = 'session_checked_at';

/* خواندن بخش payload توکن JWT (بدون اعتبارسنجی؛ فقط برای مقایسه‌ی نقش) */
const decodeJwt = (token) => {
  try {
    const part = String(token || '').split('.')[1];
    if (!part) return null;
    const json = decodeURIComponent(
      atob(part.replace(/-/g, '+').replace(/_/g, '/'))
        .split('')
        .map((c) => '%' + c.charCodeAt(0).toString(16).padStart(2, '0'))
        .join(''),
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
};

const ShopContext = createContext(null);

export const ShopProvider = ({ children }) => {
  /*
   * کاربر فقط از نشست واقعی خوانده می‌شود (بدون ورود خودکار با اکانت تست).
   * اگر از نسخه‌های قبلی یک نشست آزمایشی در مرورگر مانده باشد، پاک می‌شود.
   */
  const [user, setUser] = useState(() => {
    const token = getToken();
    if (typeof token === 'string' && token.startsWith('demo-jwt-token')) {
      clearAuth();
      return null;
    }
    const stored = getUser();
    const claims = decodeJwt(token);
    return claims?._id && String(claims._id) === String(stored?._id) ? stored : null;
  });
  /* تا وقتی نشست ذخیره‌شده با بک‌اند بررسی نشده، اپ صفحه‌ی لودینگ نشان می‌دهد (نه خطا) */
  const [authReady, setAuthReady] = useState(() => !getToken());
  const [favorites, setFavorites] = useState(readList('favorites'));
  const [compare, setCompare] = useState(readList('compare'));
  const [theme, setTheme] = useState(() => storeGet('theme') || 'light');

  const userRef = useRef(user);

  userRef.current = user;


  /* ---------- تم ---------- */
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.classList.toggle('dark', theme === 'dark');
    root.classList.toggle('light', theme === 'light');
    root.style.colorScheme = theme;
    storeSet('theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));

  /* ---------- کاربر ---------- */
  /*
   * همگام‌سازی نشست با سرور (GET /auth/session):
   *  - توکن را در سرور بررسی می‌کند؛ اگر منقضی/نامعتبر یا کاربر حذف شده بود، خروج می‌دهد.
   *  - توکن و پروفایل تازه (نقش، is_seller، تأیید فروشندگی) را جایگزین می‌کند؛
   *    پس فروشنده‌ی تازه‌تأییدشده بدون خروج و ورود دوباره کار می‌کند.
   */
  const syncSession = useCallback(async () => {
    if (!getToken()) return false;
    try {
      const res = await axios.get(`${API}/auth/session`, { ...authHeaders(), timeout: 12000 });
      const body = res.data?.body;
      if (res.data?.success && body?.token && body?.user) {
        setAuth(body.token, body.user);
        storeSet(LAST_CHECK_KEY, String(Date.now()));
        setUser(body.user);
        return true;
      }
      return false;
    } catch (err) {
      const code = err?.response?.status;
      if (code === 401 || code === 403) {
        clearAuth();
        setUser(null);
        toast.info(translateText('نشست شما منقضی شده است؛ دوباره وارد شوید'));
      }
      /* خطای شبکه: نشست دست‌نخورده می‌ماند و بار بعد دوباره امتحان می‌شود */
      return false;
    }
  }, []);

  /* ---------- پروفایل ---------- */
  const refreshUser = useCallback(async () => {
    try {
      if (getToken()) await syncSession();
    } finally {
      setAuthReady(true);
    }
  }, [syncSession]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  /* چک ۶ ساعته‌ی توکن: با تایمر، و هنگام برگشت به تب اگر ۶ ساعت گذشته باشد */
  useEffect(() => {
    const due = () => {
      const last = Number(storeGet(LAST_CHECK_KEY)) || 0;
      return Date.now() - last >= SESSION_CHECK_MS;
    };
    const check = () => {
      if (getToken() && due()) syncSession();
    };
    const onVisible = () => {
      if (document.visibilityState === 'visible') check();
    };
    check();
    const timer = window.setInterval(check, 15 * 60 * 1000);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [syncSession]);

  const login = (token, userData) => {
    setAuth(token, userData);
    storeSet(LAST_CHECK_KEY, String(Date.now()));
    setUser(userData);
  };

  const logout = () => {
    clearAuth();
    setUser(null);
  };

  /* ---------- علاقه‌مندی و مقایسه ---------- */
  const toggleFavorite = (id) => {
    const next = favorites.includes(id) ? favorites.filter((x) => x !== id) : [...favorites, id];
    setFavorites(next);
    writeList('favorites', next);
    toast.success(
      next.includes(id)
        ? translateText('به علاقه‌مندی‌ها اضافه شد')
        : translateText('از علاقه‌مندی‌ها حذف شد'),
    );
  };

  const isFavorite = (id) => favorites.includes(id);

  /* پاک کردن یک‌جای لیست علاقه‌مندی‌ها (یک بار نوشتن، بدون حلقه روی toggleFavorite) */
  const clearFavorites = () => {
    if (!favorites.length) return;
    setFavorites([]);
    writeList('favorites', []);
    toast.success(translateText('لیست علاقه‌مندی‌ها پاک شد'));
  };

  const toggleCompare = (id) => {
    if (compare.includes(id)) {
      const next = compare.filter((x) => x !== id);
      setCompare(next);
      writeList('compare', next);
      return;
    }
    if (compare.length >= 4) {
      toast.error(translateText('حداکثر ۴ محصول برای مقایسه'));
      return;
    }
    const next = [...compare, id];
    setCompare(next);
    writeList('compare', next);
    toast.success(translateText('به مقایسه اضافه شد'));
  };

  const clearCompare = () => {
    setCompare([]);
    writeList('compare', []);
  };

  const value = useMemo(
    () => ({
      user,
      authReady,
      login,
      logout,
      refreshUser,
      syncSession,
      /* catalog */
      favorites,
      toggleFavorite,
      isFavorite,
      clearFavorites,
      compare,
      toggleCompare,
      clearCompare,
      theme,
      setTheme,
      toggleTheme,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      user,
      authReady,
      favorites,
      compare,
      theme,
      syncSession,
    ],
  );

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
};

export const useShop = () => useContext(ShopContext);
