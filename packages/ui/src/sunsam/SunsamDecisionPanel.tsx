// Sunsam: panel «Modelos de decisión (Laya)» en Ajustes de modelos. Configura la Decision API de
// Unsloth Studio, la prueba y activa la herramienta `decide` del agente (servidor MCP sunsam-decision).
import {
  SUNSAM_DECISION_DEFAULT_CONFIG,
  SUNSAM_DECISION_MODELS,
  type SunsamDecisionBridge,
  type SunsamDecisionConfig,
  type SunsamDecisionTestResult,
} from "@zcode/shared";
import { ArrowLeftIcon, CheckIcon, Loader2Icon } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button.js";
import { Switch } from "@/components/ui/switch.js";
import { useZCodeIntl } from "@/i18n/IntlProvider.js";

type DecisionWindow = Window & { zcode?: { sunsamDecision?: SunsamDecisionBridge } };

export function getSunsamDecisionBridge(): SunsamDecisionBridge | undefined {
  return typeof window === "undefined" ? undefined : (window as DecisionWindow).zcode?.sunsamDecision;
}

const MODEL_LABEL: Record<(typeof SUNSAM_DECISION_MODELS)[number], string> = {
  laya: "sunsam.decision.model.laya",
  "laya-multilingual": "sunsam.decision.model.multilingual",
  "laya-english": "sunsam.decision.model.english",
  "laya-typed-decisions": "sunsam.decision.model.typed",
};

export const SUNSAM_FIELD_CLASS =
  "h-8 w-full min-w-0 rounded-md border border-border bg-background px-2 text-ui-sm outline-none focus-visible:border-ring";

export function SunsamField(props: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="text-ui-sm text-foreground">{props.label}</span>
      {props.children}
      {props.hint ? <span className="block text-ui-xs text-foreground-subtlest">{props.hint}</span> : null}
    </label>
  );
}

export function SunsamDecisionPanel({ onBack }: { onBack: () => void }) {
  const { intl } = useZCodeIntl();
  const t = useCallback(
    (id: string, values?: Record<string, string | number>) => intl.formatMessage({ id }, values),
    [intl],
  );
  const bridge = getSunsamDecisionBridge();
  const [config, setConfig] = useState<SunsamDecisionConfig>(SUNSAM_DECISION_DEFAULT_CONFIG);
  const [registered, setRegistered] = useState(false);
  const [busy, setBusy] = useState<"test" | "save" | null>(null);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    void bridge?.status().then((status) => {
      setConfig(status.config);
      setRegistered(status.registered);
    });
  }, [bridge]);

  const describeTest = useCallback(
    (result: SunsamDecisionTestResult) =>
      result.ok
        ? { ok: true, text: t("sunsam.decision.testOk", { model: result.model, ms: result.latencyMs }) }
        : { ok: false, text: t(`sunsam.decision.error.${result.code}`, { status: result.status ?? "?" }) },
    [t],
  );

  const test = async () => {
    if (!bridge) return;
    setBusy("test");
    setNotice(null);
    try {
      setNotice(describeTest(await bridge.test(config)));
    } finally {
      setBusy(null);
    }
  };

  const save = async () => {
    if (!bridge) return;
    setBusy("save");
    setNotice(null);
    try {
      const result = await bridge.save(config);
      if (result.ok) {
        setConfig(result.status.config);
        setRegistered(result.status.registered);
        setNotice({ ok: true, text: t("sunsam.decision.saved") });
      } else {
        setNotice({
          ok: false,
          text: result.error === "invalid-url" ? t("sunsam.decision.error.invalid-url") : t("sunsam.panels.writeFailed"),
        });
      }
    } finally {
      setBusy(null);
    }
  };

  const update = (patch: Partial<SunsamDecisionConfig>) => setConfig((current) => ({ ...current, ...patch }));

  return (
    <div className="space-y-4" data-testid="sunsam-decision-panel">
      <div className="flex items-center gap-2">
        <Button type="button" variant="ghost" size="icon-sm" aria-label={t("sunsam.panels.back")} onClick={onBack}>
          <ArrowLeftIcon className="size-4" aria-hidden="true" />
        </Button>
        <h2 className="text-ui-lg font-semibold text-foreground">{t("sunsam.decision.title")}</h2>
      </div>
      <p className="text-ui-sm text-foreground-subtle">{t("sunsam.decision.lead")}</p>
      <p className="rounded-lg bg-hover p-3 text-ui-sm text-foreground-subtle">{t("sunsam.decision.setup")}</p>

      <div className="space-y-3 rounded-lg border border-border p-4">
        <SunsamField label={t("sunsam.decision.url")}>
          <input
            className={SUNSAM_FIELD_CLASS}
            value={config.url}
            spellCheck={false}
            onChange={(event) => update({ url: event.target.value })}
          />
        </SunsamField>
        <SunsamField label={t("sunsam.decision.apiKey")} hint={t("sunsam.decision.apiKeyHint")}>
          <input
            className={SUNSAM_FIELD_CLASS}
            type="password"
            autoComplete="off"
            value={config.apiKey ?? ""}
            placeholder="sk-unsloth-…"
            onChange={(event) => update({ apiKey: event.target.value })}
          />
        </SunsamField>
        <SunsamField label={t("sunsam.decision.model")}>
          <select
            className={SUNSAM_FIELD_CLASS}
            value={config.model}
            onChange={(event) => update({ model: event.target.value })}
          >
            {SUNSAM_DECISION_MODELS.map((model) => (
              <option key={model} value={model}>
                {`${model} — ${t(MODEL_LABEL[model])}`}
              </option>
            ))}
          </select>
        </SunsamField>
        <label className="flex items-center justify-between gap-3">
          <span className="text-ui-sm text-foreground">{t("sunsam.decision.enabled")}</span>
          <Switch checked={config.enabled} onCheckedChange={(checked) => update({ enabled: checked === true })} />
        </label>
        <p className="flex items-center gap-1 text-ui-xs text-foreground-subtle">
          {registered ? <CheckIcon className="size-3.5" aria-hidden="true" /> : null}
          {t(registered ? "sunsam.decision.registered" : "sunsam.decision.notRegistered")}
        </p>
      </div>

      {notice ? (
        <p role="status" className={notice.ok ? "text-ui-sm text-foreground" : "text-ui-sm text-destructive"}>
          {notice.text}
        </p>
      ) : null}

      <div className="flex gap-2">
        <Button type="button" variant="outline" size="sm" disabled={!bridge || busy !== null} onClick={() => void test()}>
          {busy === "test" ? <Loader2Icon className="size-4 animate-spin" aria-hidden="true" /> : null}
          {busy === "test" ? t("sunsam.decision.testing") : t("sunsam.decision.test")}
        </Button>
        <Button type="button" size="sm" disabled={!bridge || busy !== null} onClick={() => void save()}>
          {busy === "save" ? t("sunsam.panels.saving") : t("sunsam.panels.save")}
        </Button>
      </div>
    </div>
  );
}
