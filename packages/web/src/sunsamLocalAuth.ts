/**
 * Sunsam: "login" del móvil contra el relay local de la app de escritorio.
 *
 * Con el relay local de Sunsam no hace falta cuenta de Z.ai:
 * - Modo con PIN (por defecto): el QR trae `#p=<pairId>` (nunca el secreto), el usuario
 *   introduce el PIN de 6 dígitos en la pantalla móvil y el servidor emite un token propio
 *   para ese teléfono, guardado en `localStorage` para recargas posteriores.
 * - Modo legado (`#k=<secret>`): también soportado para pruebas o integraciones previas.
 */
import type { WebAuthService } from "./auth/webAuthService.js";

type EntryAuth = Pick<
  WebAuthService,
  | "getZCodeJwtToken"
  | "getActiveAccount"
  | "startLogin"
  | "logout"
  | "subscribeSessionChange"
  | "getSessionRevision"
>;

/** El secreto local no caduca ni rota: la sesión es siempre la misma mientras dure la página. */
const SUNSAM_LOCAL_SESSION_REVISION = "sunsam-local";

const STORAGE_KEY = "sunsam-remote-local-key";

function isZaiHost(hostname: string): boolean {
  return /(^|\.)z\.ai$/i.test(hostname) || /(^|\.)bigmodel\.cn$/i.test(hostname);
}

/** True cuando la página móvil la sirve el relay local de Sunsam (IP LAN, Tailscale o localhost). */
export function isSunsamLanHost(hostname: string): boolean {
  return Boolean(hostname) && !isZaiHost(hostname);
}

/** Extrae el identificador de emparejamiento `#p=<pairId>` del QR con PIN. */
export function readSunsamLocalPairId(location: Pick<Location, "hash" | "hostname">): string | null {
  if (!isSunsamLanHost(location.hostname)) return null;
  return new URLSearchParams(location.hash.replace(/^#/, "")).get("p")?.trim() || null;
}

/** Secreto del QR (fragmento `k`) o el token emparejado guardado de una visita anterior al mismo equipo. */
export function readSunsamLocalKey(
  location: Pick<Location, "hash" | "hostname">,
  storage: Pick<Storage, "getItem" | "setItem"> | undefined,
): string | null {
  if (isZaiHost(location.hostname)) return null;
  const fromQr = new URLSearchParams(location.hash.replace(/^#/, "")).get("k")?.trim();
  if (fromQr) {
    try {
      storage?.setItem(STORAGE_KEY, fromQr);
    } catch {
      // Modo privado sin almacenamiento: vale para esta visita.
    }
    return fromQr;
  }
  try {
    return storage?.getItem(STORAGE_KEY)?.trim() || null;
  } catch {
    return null;
  }
}

export function saveSunsamLocalKey(
  storage: Pick<Storage, "setItem"> | undefined,
  token: string,
): void {
  try {
    storage?.setItem(STORAGE_KEY, token);
  } catch {
    // Modo privado sin almacenamiento
  }
}

export function clearSunsamLocalKey(
  storage: Pick<Storage, "removeItem"> | undefined,
): void {
  try {
    storage?.removeItem(STORAGE_KEY);
  } catch {
    // sin almacenamiento
  }
}

/** Auth del entry de upstream: con secreto local, ese secreto; si no, la cuenta de Z.ai. */
export function resolveSunsamEntryAuth(
  base: EntryAuth,
  key: string | null,
  storage?: Pick<Storage, "removeItem">,
): EntryAuth {
  if (!key) return base;
  return {
    getZCodeJwtToken: () => key,
    getActiveAccount: () => null,
    getSessionRevision: () => SUNSAM_LOCAL_SESSION_REVISION,
    subscribeSessionChange: () => () => undefined,
    startLogin: (...args: Parameters<EntryAuth["startLogin"]>) => base.startLogin(...args),
    logout: async () => {
      clearSunsamLocalKey(storage);
    },
  };
}

/** Auth mutable para el modo LAN con PIN: permite guardar el token tras validar el PIN sin recargar. */
export function createSunsamLanEntryAuth(
  base: EntryAuth,
  initialKey: string | null,
  storage?: Pick<Storage, "setItem" | "removeItem">,
): EntryAuth & { setKey: (nextKey: string | null) => void; getKey: () => string | null } {
  let currentKey = initialKey;
  let revisionCounter = initialKey ? 1 : 0;
  const listeners = new Set<() => void>();

  const notify = () => {
    for (const listener of listeners) listener();
  };

  return {
    getKey: () => currentKey,
    setKey: (nextKey: string | null) => {
      currentKey = nextKey;
      revisionCounter += 1;
      if (nextKey) saveSunsamLocalKey(storage, nextKey);
      else clearSunsamLocalKey(storage);
      notify();
    },
    getZCodeJwtToken: () => currentKey,
    getActiveAccount: () => null,
    getSessionRevision: () => `${SUNSAM_LOCAL_SESSION_REVISION}:${revisionCounter}`,
    subscribeSessionChange: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    startLogin: (...args: Parameters<EntryAuth["startLogin"]>) => base.startLogin(...args),
    logout: async () => {
      currentKey = null;
      revisionCounter += 1;
      clearSunsamLocalKey(storage);
      notify();
    },
  };
}
