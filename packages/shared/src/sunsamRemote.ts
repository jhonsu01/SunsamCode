/**
 * Sunsam: tipos y utilidades puras para las mejoras del control remoto local en LAN:
 * - PIN de emparejamiento de 6 dígitos (evita conexiones no autorizadas en la misma red)
 * - Comandos de firewall específicos del sistema operativo para permitir la conexión desde el móvil
 * - Canales IPC entre el proceso Main y la ventana de diálogo QR
 */

export const SUNSAM_REMOTE_CHANNELS = {
  info: "sunsam:remote:info",
  regeneratePin: "sunsam:remote:regenerate-pin",
  revokeClients: "sunsam:remote:revoke-clients",
} as const;

export type SunsamRemotePlatform = "win32" | "darwin" | "linux";

export interface SunsamRemoteLanInfo {
  enabled: boolean;
  host: string;
  port: number;
  pin: string;
  requirePin: boolean;
  pairedCount: number;
  platform: SunsamRemotePlatform;
  exePath?: string;
}

export interface SunsamRemoteBridge {
  info: () => Promise<SunsamRemoteLanInfo>;
  regeneratePin: () => Promise<SunsamRemoteLanInfo>;
  revokeClients: () => Promise<SunsamRemoteLanInfo>;
}

/** Formatea un PIN de 6 dígitos como "482 917" para facilitar la lectura desde el móvil. */
export function formatSunsamPairingPin(pin: string): string {
  const digits = pin.replace(/\D/g, "");
  if (digits.length === 6) {
    return `${digits.slice(0, 3)} ${digits.slice(3)}`;
  }
  return pin;
}

export interface SunsamFirewallCommandItem {
  label: string;
  command: string;
}

/**
 * Devuelve los comandos concretos para abrir el puerto del control remoto LAN en el firewall
 * del sistema operativo actual.
 */
export function buildSunsamFirewallCommands(
  platform: SunsamRemotePlatform,
  port: number,
): SunsamFirewallCommandItem[] {
  const safePort = Number.isInteger(port) && port > 0 && port < 65536 ? port : 47831;
  if (platform === "win32") {
    return [
      {
        label: "PowerShell (Administrador)",
        command: `New-NetFirewallRule -DisplayName "Sunsam Code LAN Remote" -Direction Inbound -Protocol TCP -LocalPort ${safePort} -Action Allow -Profile Private`,
      },
    ];
  }
  if (platform === "darwin") {
    return [
      {
        label: "Terminal (macOS)",
        command:
          'sudo /usr/libexec/ApplicationFirewall/socketfilterfw --add "/Applications/Sunsam Code.app" --unblockapp "/Applications/Sunsam Code.app"',
      },
    ];
  }
  return [
    {
      label: "Ubuntu / Debian (UFW)",
      command: `sudo ufw allow ${safePort}/tcp`,
    },
    {
      label: "Fedora / RHEL (firewalld)",
      command: `sudo firewall-cmd --add-port=${safePort}/tcp --permanent && sudo firewall-cmd --reload`,
    },
  ];
}
