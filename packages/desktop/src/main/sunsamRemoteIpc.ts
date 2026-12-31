/**
 * Sunsam: IPC del proceso Main para consultar y rotar el PIN de emparejamiento LAN, revocar
 * teléfonos emparejados y mostrar el puerto activo en la ayuda de firewall.
 */
import { ipcMain } from "electron";
import { SUNSAM_REMOTE_CHANNELS, type SunsamRemoteLanInfo } from "@zcode/shared";

export interface SunsamRemoteIpcTarget {
  getLanInfo(): Promise<SunsamRemoteLanInfo>;
  regeneratePin(): Promise<SunsamRemoteLanInfo>;
  revokePairedClients(): Promise<SunsamRemoteLanInfo>;
}

export function registerSunsamRemoteIpcHandlers(target: SunsamRemoteIpcTarget): void {
  ipcMain.handle(SUNSAM_REMOTE_CHANNELS.info, () => target.getLanInfo());
  ipcMain.handle(SUNSAM_REMOTE_CHANNELS.regeneratePin, () => target.regeneratePin());
  ipcMain.handle(SUNSAM_REMOTE_CHANNELS.revokeClients, () => target.revokePairedClients());
}
