const SESSION_KEY = "fitpulse_session";
const CSRF_KEY = "fitpulse_csrf";
const LOGIN_GUARD_KEY = "fitpulse_login_guard";

const SESSION_DURATION_MS = 60 * 60 * 1000; // 60 minutes
const IDLE_TIMEOUT_MS = 15 * 60 * 1000; // 15 minutes
const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 30 * 1000; // 30 seconds
const PBKDF2_ITERATIONS = 100000;

function toHex(buffer) {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function fromHex(hex) {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = parseInt(hex.slice(i, i + 2), 16);
  }
  return bytes;
}

export function generateSalt(byteLength = 16) {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return toHex(bytes);
}

export function generateToken(byteLength = 24) {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return toHex(bytes);
}

export async function hashPassword(password, salt) {
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveBits"]
  );
  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: fromHex(salt),
      iterations: PBKDF2_ITERATIONS,
      hash: "SHA-256",
    },
    keyMaterial,
    256
  );
  return toHex(derivedBits);
}

function constantTimeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function verifyPassword(password, salt, expectedHash) {
  if (!password || !salt || !expectedHash) return false;
  const computed = await hashPassword(password, salt);
  return constantTimeEqual(computed, expectedHash);
}

export function validatePasswordStrength(password) {
  const checks = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };
  const score = Object.values(checks).filter(Boolean).length;
  let label = "Weak";
  if (score >= 5) label = "Strong";
  else if (score >= 3) label = "Medium";

  return {
    isValid: checks.length && checks.uppercase && checks.lowercase && checks.number && checks.special,
    score,
    label,
    checks,
  };
}

export function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

export function validateEmail(email) {
  const normalized = normalizeEmail(email);
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalized);
}

export function sanitizeText(value, maxLength = 300) {
  return String(value || "")
    .replace(/[<>]/g, "")
    .trim()
    .slice(0, maxLength);
}

export function sanitizeImageUrl(url, fallback) {
  const trimmed = String(url || "").trim();
  if (!trimmed) return fallback;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
  } catch {
    return fallback;
  }
  return fallback;
}

export function stripSensitiveUserFields(user) {
  if (!user || typeof user !== "object") return null;
  const safeUser = { ...user };
  delete safeUser.passwordHash;
  delete safeUser.salt;
  delete safeUser.password;
  return safeUser;
}

export function createSession(user) {
  const safeUser = stripSensitiveUserFields(user);
  const now = Date.now();
  const token = generateToken(24);
  const csrfToken = generateToken(16);

  const session = {
    user: safeUser,
    token,
    issuedAt: now,
    expiresAt: now + SESSION_DURATION_MS,
    lastActivity: now,
  };

  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  localStorage.setItem(CSRF_KEY, csrfToken);
  return session;
}

export function getValidSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw);
    if (!session || !session.user || !session.token || !session.expiresAt) {
      clearSession();
      return null;
    }
    const now = Date.now();
    if (now > session.expiresAt || now - (session.lastActivity || session.issuedAt) > IDLE_TIMEOUT_MS) {
      clearSession();
      return null;
    }
    return session;
  } catch {
    clearSession();
    return null;
  }
}

export function touchSessionActivity() {
  const session = getValidSession();
  if (!session) return null;
  const updated = {
    ...session,
    lastActivity: Date.now(),
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(updated));
  return updated;
}

export function getCsrfToken() {
  return localStorage.getItem(CSRF_KEY) || "";
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(CSRF_KEY);
}

export function checkLoginLockout(email) {
  const key = normalizeEmail(email);
  if (!key) return { locked: false, remainingSeconds: 0 };
  try {
    const map = JSON.parse(localStorage.getItem(LOGIN_GUARD_KEY) || "{}");
    const entry = map[key];
    if (!entry || !entry.lockedUntil) return { locked: false, remainingSeconds: 0 };
    const remainingMs = entry.lockedUntil - Date.now();
    if (remainingMs > 0) {
      return {
        locked: true,
        remainingSeconds: Math.ceil(remainingMs / 1000),
      };
    }
    delete map[key];
    localStorage.setItem(LOGIN_GUARD_KEY, JSON.stringify(map));
    return { locked: false, remainingSeconds: 0 };
  } catch {
    return { locked: false, remainingSeconds: 0 };
  }
}

export function recordFailedLogin(email) {
  const key = normalizeEmail(email);
  if (!key) return { locked: false, attemptsLeft: MAX_LOGIN_ATTEMPTS };
  try {
    const map = JSON.parse(localStorage.getItem(LOGIN_GUARD_KEY) || "{}");
    const current = map[key] || { attempts: 0, lockedUntil: null };
    const attempts = current.attempts + 1;

    if (attempts >= MAX_LOGIN_ATTEMPTS) {
      map[key] = { attempts, lockedUntil: Date.now() + LOCKOUT_DURATION_MS };
      localStorage.setItem(LOGIN_GUARD_KEY, JSON.stringify(map));
      return {
        locked: true,
        attemptsLeft: 0,
        remainingSeconds: Math.ceil(LOCKOUT_DURATION_MS / 1000),
      };
    }

    map[key] = { attempts, lockedUntil: null };
    localStorage.setItem(LOGIN_GUARD_KEY, JSON.stringify(map));
    return {
      locked: false,
      attemptsLeft: MAX_LOGIN_ATTEMPTS - attempts,
      remainingSeconds: 0,
    };
  } catch {
    return { locked: false, attemptsLeft: MAX_LOGIN_ATTEMPTS };
  }
}

export function resetLoginAttempts(email) {
  const key = normalizeEmail(email);
  if (!key) return;
  try {
    const map = JSON.parse(localStorage.getItem(LOGIN_GUARD_KEY) || "{}");
    if (map[key]) {
      delete map[key];
      localStorage.setItem(LOGIN_GUARD_KEY, JSON.stringify(map));
    }
  } catch {
    // ignore storage errors
  }
}
