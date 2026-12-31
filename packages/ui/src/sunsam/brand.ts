/**
 * Sunsam Code 品牌覆盖层（Sunsam brand overlay）。
 *
 * 目的：把 fork 的品牌定制集中在少数几个文件里，使 upstream（zai-org/ZCode）更新时
 * 冲突面最小。上游文件只在入口处调用这里的函数，而不是逐条修改 i18n 文案。
 *
 * Capa de personalización de Sunsam: todos los ajustes de marca se concentran aquí
 * para que las actualizaciones de upstream se fusionen con el menor número de conflictos.
 */

import { SUNSAM_PRODUCT_NAME, applySunsamBrandToText, type Locale } from "@zcode/shared";
import { SUNSAM_LOCALE_OPTIONS } from "./locales/index.js";
import { SUNSAM_MCPB_MESSAGES } from "./mcpbMessages.js";
import { sunsamAntigravityMessages } from "./antigravityMessages.js";
import { sunsamPanelMessages } from "./panelMessages.js";
import { sunsamVoiceMessages } from "./voiceMessages.js";
import { sunsamRemoteLanMessages } from "./remoteLanMessages.js";

export const SUNSAM_BRAND = Object.freeze({
  productName: SUNSAM_PRODUCT_NAME,
  shortName: "Sunsam",
  /**
   * true oculta en Model settings el grupo "Providers" (Z.ai / Start Plan / Coding Plan) y deja
   * únicamente "Custom providers". Desactivado: el proveedor oficial Z.ai vuelve a mostrarse para
   * quien quiera iniciar sesión y ver su plan y su uso, junto a los Custom providers.
   */
  hideBuiltinModelProviders: false,
});

/**
 * Textos exclusivos de Sunsam. Viven aquí (y no en los locales de upstream) para que las
 * actualizaciones de `en-US.ts` / `zh-CN.ts` no choquen con la capa de personalización.
 */
const SUNSAM_LOCALE_LABELS: Record<string, string> = Object.fromEntries(
  SUNSAM_LOCALE_OPTIONS.flatMap((option) => [
    [`settings.locale.${option.locale}`, option.nativeName],
    [`sidebar.settings.locale.${option.locale}`, option.nativeName],
  ]),
);

// ja-JP no tiene tabla propia: cae al inglés.
const SUNSAM_MESSAGES: Record<"en-US", Record<string, string>> &
  Partial<Record<Locale, Record<string, string>>> = {
  "en-US": {
    ...SUNSAM_LOCALE_LABELS,
    "sunsam.modelProvider.customOnlyEmpty":
      "No custom providers yet. Use “Add provider” to connect an OpenAI- or Anthropic-compatible endpoint (LM Studio, Ollama, vLLM, Sunsam Mesh…).",
  },
  "zh-CN": {
    ...SUNSAM_LOCALE_LABELS,
    "sunsam.modelProvider.customOnlyEmpty":
      "还没有自定义供应商。点击“添加供应商”连接兼容 OpenAI 或 Anthropic 的端点（LM Studio、Ollama、vLLM、Sunsam Mesh 等）。",
  },
  "es-ES": {
    ...SUNSAM_LOCALE_LABELS,
    "sunsam.modelProvider.customOnlyEmpty":
      "Aún no hay proveedores personalizados. Usa «Añadir proveedor» para conectar un endpoint compatible con OpenAI o Anthropic (LM Studio, Ollama, vLLM, Sunsam Mesh…).",
  },
  "pt-BR": {
    ...SUNSAM_LOCALE_LABELS,
    "sunsam.modelProvider.customOnlyEmpty":
      "Ainda não há provedores personalizados. Use “Adicionar provedor” para conectar um endpoint compatível com OpenAI ou Anthropic (LM Studio, Ollama, vLLM, Sunsam Mesh…).",
  },
  "fr-FR": {
    ...SUNSAM_LOCALE_LABELS,
    "sunsam.modelProvider.customOnlyEmpty":
      "Aucun fournisseur personnalisé pour l’instant. Utilisez « Ajouter un fournisseur » pour connecter un endpoint compatible OpenAI ou Anthropic (LM Studio, Ollama, vLLM, Sunsam Mesh…).",
  },
  "ru-RU": {
    ...SUNSAM_LOCALE_LABELS,
    "sunsam.modelProvider.customOnlyEmpty":
      "Пользовательских провайдеров пока нет. Нажмите «Добавить провайдера», чтобы подключить endpoint, совместимый с OpenAI или Anthropic (LM Studio, Ollama, vLLM, Sunsam Mesh…).",
  },
  "ko-KR": {
    ...SUNSAM_LOCALE_LABELS,
    "sunsam.modelProvider.customOnlyEmpty":
      "아직 사용자 지정 공급자가 없습니다. “공급자 추가”를 눌러 OpenAI 또는 Anthropic 호환 엔드포인트(LM Studio, Ollama, vLLM, Sunsam Mesh…)를 연결하세요.",
  },
};

const brandedMessagesCache = new WeakMap<Record<string, string>, Record<string, string>>();

/**
 * Devuelve una copia de la tabla de mensajes con el nombre de producto reemplazado y los
 * textos propios de Sunsam añadidos. Se memoiza por tabla para que cambiar de idioma no
 * vuelva a recorrer todos los mensajes.
 */
export function applySunsamBrandToMessages(
  messages: Record<string, string>,
  locale: string,
): Record<string, string> {
  const cached = brandedMessagesCache.get(messages);
  if (cached) {
    return cached;
  }
  const branded: Record<string, string> = {};
  for (const [id, message] of Object.entries(messages)) {
    branded[id] = applySunsamBrandToText(message);
  }
  Object.assign(
    branded,
    SUNSAM_MESSAGES[locale as keyof typeof SUNSAM_MESSAGES] ?? SUNSAM_MESSAGES["en-US"],
  );
  Object.assign(
    branded,
    SUNSAM_MCPB_MESSAGES[locale as keyof typeof SUNSAM_MCPB_MESSAGES] ??
      SUNSAM_MCPB_MESSAGES["en-US"],
  );
  Object.assign(branded, sunsamAntigravityMessages(locale));
  Object.assign(branded, sunsamPanelMessages(locale));
  Object.assign(branded, sunsamVoiceMessages(locale));
  Object.assign(branded, sunsamRemoteLanMessages(locale));
  brandedMessagesCache.set(messages, branded);
  return branded;
}
