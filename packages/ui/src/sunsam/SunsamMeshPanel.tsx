// Sunsam: panel de Sunsam Mesh en Ajustes de modelos (mejora «Panel Sunsam Mesh en Settings» de la
// hoja de ruta): estado de la pasarela y de los equipos, calibración del router, y las opciones del
// router y del feedback de ~/.sunsam/mesh.json. Mesh aplica los cambios al reiniciarse.
import {
  SUNSAM_DECISION_DEFAULT_URL,
  SUNSAM_DECISION_MODELS,
  type SunsamMeshBridge,
  type SunsamMeshSampling,
  type SunsamMeshSettings,
  type SunsamMeshStatus,
} from "@zcode/shared";
import { ArrowLeftIcon, Loader2Icon, RefreshCwIcon } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button.js";
import { Switch } from "@/components/ui/switch.js";
import { useZCodeIntl } from "@/i18n/IntlProvider.js";
import { SUNSAM_FIELD_CLASS, SunsamField } from "./SunsamDecisionPanel.js";

type MeshWindow = Window & { zcode?: { sunsamMesh?: SunsamMeshBridge } };

export function getSunsamMeshBridge(): SunsamMeshBridge | undefined {
  return typeof window === "undefined" ? undefined : (window as MeshWindow).zcode?.sunsamMesh;
}

const FEEDBACK_KEYS = ["rlcd", "byteDistill", "layaSoftLabels"] as const;

function fixed(value: number | null | undefined, digits = 3): string {
  return value === null || value === undefined ? "—" : value.toFixed(digits);
}

export function SunsamMeshPanel({ onBack }: { onBack: () => void }) {
  const { intl } = useZCodeIntl();
  const t = useCallback(
    (id: string, values?: Record<string, string | number>) => intl.formatMessage({ id }, values),
    [intl],
  );
  const bridge = getSunsamMeshBridge();
  const [status, setStatus] = useState<SunsamMeshStatus | null>(null);
  const [settings, setSettings] = useState<SunsamMeshSettings | null>(null);
  const [busy, setBusy] = useState<"load" | "save" | null>("load");
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  const load = useCallback(async () => {
    if (!bridge) return;
    setBusy("load");
    try {
      const next = await bridge.status();
      setStatus(next);
      setSettings(next.settings);
    } finally {
      setBusy(null);
    }
  }, [bridge]);

  useEffect(() => {
    void load();
  }, [load]);

  const save = async () => {
    if (!bridge || !settings) return;
    setBusy("save");
    setNotice(null);
    try {
      const result = await bridge.save(settings);
      if (result.ok) {
        setStatus(result.status);
        setSettings(result.status.settings);
        setNotice({ ok: true, text: t("sunsam.mesh.saved") });
      } else {
        const text =
          result.error === "invalid-json"
            ? t("sunsam.mesh.configInvalid", { path: status?.configPath ?? "mesh.json" })
            : result.error === "invalid-settings"
              ? t("sunsam.mesh.invalidSettings")
              : t("sunsam.panels.writeFailed");
        setNotice({ ok: false, text });
      }
    } finally {
      setBusy(null);
    }
  };

  const update = (patch: Partial<SunsamMeshSettings>) =>
    setSettings((current) => (current ? { ...current, ...patch } : current));
  const updateLaya = (patch: Partial<SunsamMeshSettings["laya"]>) =>
    setSettings((current) => (current ? { ...current, laya: { ...current.laya, ...patch } } : current));
  const updateFeedback = (key: (typeof FEEDBACK_KEYS)[number], patch: Partial<SunsamMeshSampling>) =>
    setSettings((current) =>
      current
        ? { ...current, feedback: { ...current.feedback, [key]: { ...current.feedback[key], ...patch } } }
        : current,
    );

  const calibration = status?.calibration;

  return (
    <div className="space-y-4" data-testid="sunsam-mesh-panel">
      <div className="flex items-center gap-2">
        <Button type="button" variant="ghost" size="icon-sm" aria-label={t("sunsam.panels.back")} onClick={onBack}>
          <ArrowLeftIcon className="size-4" aria-hidden="true" />
        </Button>
        <h2 className="flex-1 text-ui-lg font-semibold text-foreground">{t("sunsam.mesh.title")}</h2>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={t("sunsam.panels.refresh")}
          title={t("sunsam.panels.refresh")}
          disabled={busy !== null}
          onClick={() => void load()}
        >
          {busy === "load" ? (
            <Loader2Icon className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <RefreshCwIcon className="size-4" aria-hidden="true" />
          )}
        </Button>
      </div>
      <p className="text-ui-sm text-foreground-subtle">{t("sunsam.mesh.lead")}</p>

      {status ? (
        <div className="space-y-2 rounded-lg bg-hover p-3 text-ui-sm">
          <p className={status.running ? "text-foreground" : "text-foreground-subtle"}>
            <span
              className={`mr-2 inline-block size-2 rounded-full ${status.running ? "bg-green-500" : "bg-foreground-subtlest"}`}
              aria-hidden="true"
            />
            {status.running
              ? t("sunsam.mesh.running", { url: status.gatewayUrl, node: status.nodeId ?? "?" })
              : t("sunsam.mesh.stopped", { url: status.gatewayUrl })}
          </p>
          {status.unauthorized ? <p className="text-destructive">{t("sunsam.mesh.unauthorized")}</p> : null}
          {!status.configExists ? (
            <p className="text-foreground-subtle">{t("sunsam.mesh.configMissing", { path: status.configPath })}</p>
          ) : null}
          {status.configError ? (
            <p className="text-destructive">{t("sunsam.mesh.configInvalid", { path: status.configPath })}</p>
          ) : null}
          {typeof status.feedbackQueue === "number" && status.feedbackQueue > 0 ? (
            <p className="text-foreground-subtle">{t("sunsam.mesh.queue", { count: status.feedbackQueue })}</p>
          ) : null}
        </div>
      ) : null}

      {status?.running ? (
        <section className="space-y-2">
          <h3 className="text-ui-base font-medium text-foreground">{t("sunsam.mesh.peers")}</h3>
          {status.peers.length === 0 ? (
            <p className="text-ui-sm text-foreground-subtle">{t("sunsam.mesh.noPeers")}</p>
          ) : (
            <ul className="divide-y divide-border rounded-lg border border-border">
              {status.peers.map((peer) => (
                <li key={peer.id} className="flex items-center justify-between gap-3 px-3 py-2 text-ui-sm">
                  <div className="min-w-0">
                    <p className="truncate text-foreground">
                      {peer.id} <span className="text-foreground-subtlest">· {peer.tier}</span>
                      {peer.discovered ? (
                        <span className="text-foreground-subtlest"> · {t("sunsam.mesh.peer.discovered")}</span>
                      ) : null}
                    </p>
                    <p className="truncate font-mono text-ui-xs text-foreground-subtlest">{peer.baseUrl}</p>
                  </div>
                  <div className="shrink-0 text-right text-ui-xs text-foreground-subtle">
                    <p className={peer.healthy ? "text-foreground" : "text-destructive"}>
                      {t(peer.healthy ? "sunsam.mesh.peer.up" : "sunsam.mesh.peer.down")}
                    </p>
                    <p>{t("sunsam.mesh.peer.load", { now: peer.inflight, max: peer.maxInflight ?? "?" })}</p>
                    {peer.ttftMs !== undefined ? (
                      <p>{t("sunsam.mesh.peer.ttft", { ms: Math.round(peer.ttftMs) })}</p>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          )}
          <h3 className="pt-2 text-ui-base font-medium text-foreground">{t("sunsam.mesh.calibration")}</h3>
          {calibration && calibration.count > 0 ? (
            <div className="flex flex-wrap items-center gap-2 text-ui-sm text-foreground-subtle">
              <span>
                {t("sunsam.mesh.calibration.stats", {
                  count: calibration.count,
                  brier: fixed(calibration.brier),
                  ece: fixed(calibration.expectedCalibrationError),
                })}
              </span>
              {typeof calibration.suggestedThreshold === "number" ? (
                <>
                  <span>{t("sunsam.mesh.calibration.suggested", { value: fixed(calibration.suggestedThreshold, 2) })}</span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => update({ threshold: Number(calibration.suggestedThreshold!.toFixed(2)) })}
                  >
                    {t("sunsam.mesh.calibration.apply")}
                  </Button>
                </>
              ) : null}
            </div>
          ) : (
            <p className="text-ui-sm text-foreground-subtle">{t("sunsam.mesh.calibration.none")}</p>
          )}
        </section>
      ) : null}

      {settings ? (
        <section className="space-y-3 rounded-lg border border-border p-4">
          <h3 className="text-ui-base font-medium text-foreground">{t("sunsam.mesh.router")}</h3>
          <SunsamField label={t("sunsam.mesh.threshold", { value: settings.threshold.toFixed(2) })}>
            <input
              className="w-full"
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={settings.threshold}
              onChange={(event) => update({ threshold: Number(event.target.value) })}
            />
          </SunsamField>
          <SunsamField label={t("sunsam.mesh.classifier")}>
            <select
              className={SUNSAM_FIELD_CLASS}
              value={settings.classifier}
              onChange={(event) => update({ classifier: event.target.value === "laya" ? "laya" : "heuristic" })}
            >
              <option value="heuristic">{t("sunsam.mesh.classifier.heuristic")}</option>
              <option value="laya">{t("sunsam.mesh.classifier.laya")}</option>
            </select>
          </SunsamField>
          {settings.classifier === "laya" ? (
            <div className="space-y-3 border-l-2 border-border pl-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  updateLaya({ url: SUNSAM_DECISION_DEFAULT_URL, model: settings.laya.model ?? "laya", timeoutMs: Math.max(settings.laya.timeoutMs, 1500) })
                }
              >
                {t("sunsam.mesh.laya.useUnsloth")}
              </Button>
              <SunsamField label={t("sunsam.mesh.laya.url")}>
                <input
                  className={SUNSAM_FIELD_CLASS}
                  value={settings.laya.url}
                  spellCheck={false}
                  onChange={(event) => updateLaya({ url: event.target.value.trim() })}
                />
              </SunsamField>
              <SunsamField label={t("sunsam.mesh.laya.apiKey")}>
                <input
                  className={SUNSAM_FIELD_CLASS}
                  type="password"
                  autoComplete="off"
                  value={settings.laya.apiKey ?? ""}
                  onChange={(event) => updateLaya({ apiKey: event.target.value.trim() || undefined })}
                />
              </SunsamField>
              <SunsamField label={t("sunsam.mesh.laya.model")}>
                <select
                  className={SUNSAM_FIELD_CLASS}
                  value={settings.laya.model ?? ""}
                  onChange={(event) => updateLaya({ model: event.target.value || undefined })}
                >
                  <option value="">—</option>
                  {SUNSAM_DECISION_MODELS.map((model) => (
                    <option key={model} value={model}>
                      {model}
                    </option>
                  ))}
                </select>
              </SunsamField>
              <SunsamField label={t("sunsam.mesh.laya.timeout")}>
                <input
                  className={SUNSAM_FIELD_CLASS}
                  type="number"
                  min={50}
                  max={60000}
                  step={50}
                  value={settings.laya.timeoutMs}
                  onChange={(event) => updateLaya({ timeoutMs: Number(event.target.value) })}
                />
              </SunsamField>
            </div>
          ) : null}

          <h3 className="pt-2 text-ui-base font-medium text-foreground">{t("sunsam.mesh.feedback")}</h3>
          {FEEDBACK_KEYS.map((key) => (
            <div key={key} className="flex items-center gap-3">
              <Switch
                checked={settings.feedback[key].enabled}
                onCheckedChange={(checked) => updateFeedback(key, { enabled: checked === true })}
                aria-label={t(`sunsam.mesh.feedback.${key}`)}
              />
              <span className="flex-1 text-ui-sm text-foreground">{t(`sunsam.mesh.feedback.${key}`)}</span>
              <label className="flex items-center gap-1 text-ui-xs text-foreground-subtle">
                <input
                  className="h-7 w-16 rounded-md border border-border bg-background px-1 text-right text-ui-xs"
                  type="number"
                  min={0}
                  max={100}
                  step={1}
                  value={Math.round(settings.feedback[key].sampleRate * 100)}
                  disabled={!settings.feedback[key].enabled}
                  onChange={(event) => updateFeedback(key, { sampleRate: Number(event.target.value) / 100 })}
                />
                %
              </label>
            </div>
          ))}
        </section>
      ) : null}

      {notice ? (
        <p role="status" className={notice.ok ? "text-ui-sm text-foreground" : "text-ui-sm text-destructive"}>
          {notice.text}
        </p>
      ) : null}

      <Button type="button" size="sm" disabled={!bridge || !settings || busy !== null || Boolean(status?.configError)} onClick={() => void save()}>
        {busy === "save" ? t("sunsam.panels.saving") : t("sunsam.panels.save")}
      </Button>
    </div>
  );
}
