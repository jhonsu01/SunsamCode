/**
 * Sunsam: bloque debajo del QR en «Control remoto desde el móvil» con:
 * 1. PIN de 6 dígitos para emparejar en LAN (con rotación y revocación de móviles)
 * 2. Aviso de firewall con los comandos exactos del SO y botón de copia
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  buildSunsamFirewallCommands,
  formatSunsamPairingPin,
  type SunsamRemoteBridge,
  type SunsamRemoteLanInfo,
} from "@zcode/shared";
import { CopyIcon, RefreshCwIcon, ShieldAlertIcon, ShieldCheckIcon, UnlinkIcon } from "lucide-react";
import { Button } from "@/components/ui/button.js";
import { toast } from "@/components/ui/toast.js";
import { useZCodeIntl } from "@/i18n/IntlProvider.js";

type RemoteWindow = Window & { zcode?: { sunsamRemote?: SunsamRemoteBridge } };

function getRemoteBridge(): SunsamRemoteBridge | undefined {
  return typeof window === "undefined" ? undefined : (window as RemoteWindow).zcode?.sunsamRemote;
}

export function SunsamRemoteLanExtras({ refreshKey }: { refreshKey?: string }) {
  const { intl } = useZCodeIntl();
  const bridge = getRemoteBridge();
  const [info, setInfo] = useState<SunsamRemoteLanInfo | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!bridge) return;
    try {
      setInfo(await bridge.info());
    } catch {
      // silencioso
    }
  }, [bridge]);

  useEffect(() => {
    void load();
  }, [load, refreshKey]);

  const firewallCommands = useMemo(
    () => (info ? buildSunsamFirewallCommands(info.platform, info.port) : []),
    [info],
  );

  const handleRegenerate = async () => {
    if (!bridge || busy) return;
    setBusy(true);
    try {
      setInfo(await bridge.regeneratePin());
      toast(intl.formatMessage({ id: "sunsam.remote.pin.regenerated" }));
    } finally {
      setBusy(false);
    }
  };

  const handleRevoke = async () => {
    if (!bridge || busy) return;
    setBusy(true);
    try {
      setInfo(await bridge.revokeClients());
      toast(intl.formatMessage({ id: "sunsam.remote.pin.revoked" }));
    } finally {
      setBusy(false);
    }
  };

  const handleCopyCommand = async (command: string) => {
    try {
      await navigator.clipboard.writeText(command);
      toast(intl.formatMessage({ id: "sunsam.remote.firewall.copied" }));
    } catch {
      // silencioso
    }
  };

  if (!bridge || !info?.enabled) return null;

  return (
    <div className="mt-3 space-y-2.5" data-testid="sunsam-remote-lan-extras">
      {info.requirePin ? (
        <div className="rounded-lg border border-border bg-surface px-3 py-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldCheckIcon className="size-4 shrink-0 text-primary" aria-hidden="true" />
              <span className="text-ui-sm font-medium text-foreground">
                {intl.formatMessage({ id: "sunsam.remote.pin.title" })}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={busy}
                className="h-7 gap-1.5 text-ui-xs enabled:cursor-pointer"
                onClick={() => void handleRegenerate()}
              >
                <RefreshCwIcon className="size-3" aria-hidden="true" />
                {intl.formatMessage({ id: "sunsam.remote.pin.regenerate" })}
              </Button>
              {info.pairedCount > 0 ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={busy}
                  className="h-7 gap-1.5 text-ui-xs text-destructive hover:text-destructive enabled:cursor-pointer"
                  onClick={() => void handleRevoke()}
                >
                  <UnlinkIcon className="size-3" aria-hidden="true" />
                  {intl.formatMessage(
                    { id: "sunsam.remote.pin.revoke" },
                    { count: info.pairedCount },
                  )}
                </Button>
              ) : null}
            </div>
          </div>
          <div
            data-testid="sunsam-remote-pairing-pin"
            className="mt-2 select-all text-center font-mono text-2xl font-bold tracking-[0.28em] text-foreground"
          >
            {formatSunsamPairingPin(info.pin)}
          </div>
          <p className="mt-1.5 text-center text-ui-xs/relaxed text-foreground-subtle">
            {intl.formatMessage({ id: "sunsam.remote.pin.description" })}
          </p>
          <p className="mt-1 text-center text-[11px]/relaxed text-foreground-subtle/80">
            {intl.formatMessage({ id: "sunsam.remote.https.hint" })}
          </p>
        </div>
      ) : null}

      <details className="rounded-lg border border-border bg-surface px-3 py-2 text-ui-xs">
        <summary className="flex cursor-pointer list-none items-center gap-2 font-medium text-foreground-subtle hover:text-foreground">
          <ShieldAlertIcon className="size-3.5 shrink-0 text-warning" aria-hidden="true" />
          <span>
            {intl.formatMessage(
              { id: "sunsam.remote.firewall.title" },
              { port: info.port },
            )}
          </span>
        </summary>
        <div className="mt-2 space-y-2 border-t border-border pt-2">
          <p className="text-ui-xs/relaxed text-foreground-subtle">
            {intl.formatMessage(
              { id: "sunsam.remote.firewall.description" },
              { port: info.port },
            )}
          </p>
          {firewallCommands.map((item) => (
            <div key={item.label} className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-foreground">{item.label}</span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-6 gap-1 px-2 text-ui-xs enabled:cursor-pointer"
                  onClick={() => void handleCopyCommand(item.command)}
                >
                  <CopyIcon className="size-3" aria-hidden="true" />
                  {intl.formatMessage({ id: "sunsam.remote.firewall.copy" })}
                </Button>
              </div>
              <pre className="overflow-x-auto rounded-md border border-border bg-background px-2.5 py-1.5 font-mono text-[11px] leading-relaxed text-foreground select-all">
                <code>{item.command}</code>
              </pre>
            </div>
          ))}
        </div>
      </details>
    </div>
  );
}
