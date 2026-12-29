/* oxlint-disable eslint(max-lines) -- textos de dictado local TinyASR en los 8 idiomas de la app, no lógica. */
// Sunsam: textos del ajuste «Dictado de voz (TinyASR)» y progreso de descarga en los 8 idiomas de interfaz.
import type { Locale } from "@zcode/shared";

const EN: Record<string, string> = {
  "sunsam.voice.title": "Voice input (TinyASR · local)",
  "sunsam.voice.description":
    "On-device speech recognition running in WebAssembly. No audio leaves your computer; models are cached locally on first use.",
  "sunsam.voice.mode.ui": "Follow interface language ({language})",
  "sunsam.voice.mode.auto": "Auto-detect spoken language (tinylid)",
  "sunsam.voice.group.automatic": "Automatic",
  "sunsam.voice.group.languages": "Fixed language",
  "sunsam.voice.modelLabel": "Local speech model",
  "sunsam.voice.modelReady": "Ready locally · {file} ({size})",
  "sunsam.voice.modelNotDownloaded": "Not downloaded yet ({file}, ~{mb} MB) — downloads automatically on first use",
  "sunsam.voice.cacheTotal": "Cache: {size} ({count} files)",
  "sunsam.voice.cacheEmpty": "No local models cached yet",
  "sunsam.voice.download": "Download model",
  "sunsam.voice.downloading": "Downloading… {pct}%",
  "sunsam.voice.downloadingIndeterminate": "Downloading model…",
  "sunsam.voice.downloaded": "Voice model downloaded and ready offline.",
  "sunsam.voice.downloadFailed": "Could not download the voice model. Check your internet connection.",
  "sunsam.voice.clearCache": "Clear cache",
  "sunsam.voice.cacheCleared": "Voice model cache cleared.",
  "sunsam.voice.toastDownloading": "Downloading {language} voice model… {pct}%",
  "sunsam.voice.toastPreparing": "Preparing {language} voice model…",
};

const ES: Record<string, string> = {
  "sunsam.voice.title": "Dictado de voz (TinyASR · local)",
  "sunsam.voice.description":
    "Reconocimiento de voz en el equipo mediante WebAssembly. El audio no sale de tu computadora; los modelos se guardan en caché local al usarlos.",
  "sunsam.voice.mode.ui": "Seguir idioma de la interfaz ({language})",
  "sunsam.voice.mode.auto": "Detectar idioma hablado automáticamente (tinylid)",
  "sunsam.voice.group.automatic": "Automático",
  "sunsam.voice.group.languages": "Idioma fijo",
  "sunsam.voice.modelLabel": "Modelo de voz local",
  "sunsam.voice.modelReady": "Listo en local · {file} ({size})",
  "sunsam.voice.modelNotDownloaded": "Aún no descargado ({file}, ~{mb} MB) — se descarga automáticamente al usarlo",
  "sunsam.voice.cacheTotal": "Caché: {size} ({count} archivos)",
  "sunsam.voice.cacheEmpty": "Aún no hay modelos locales en caché",
  "sunsam.voice.download": "Descargar modelo",
  "sunsam.voice.downloading": "Descargando… {pct}%",
  "sunsam.voice.downloadingIndeterminate": "Descargando modelo…",
  "sunsam.voice.downloaded": "Modelo de voz descargado y listo sin conexión.",
  "sunsam.voice.downloadFailed": "No se pudo descargar el modelo de voz. Revisa tu conexión a internet.",
  "sunsam.voice.clearCache": "Limpiar caché",
  "sunsam.voice.cacheCleared": "Caché de modelos de voz limpiada.",
  "sunsam.voice.toastDownloading": "Descargando modelo de voz ({language})… {pct}%",
  "sunsam.voice.toastPreparing": "Preparando modelo de voz ({language})…",
};

const PT: Record<string, string> = {
  "sunsam.voice.title": "Entrada de voz (TinyASR · local)",
  "sunsam.voice.description":
    "Reconhecimento de voz no dispositivo em WebAssembly. Nenhum áudio sai do seu computador; os modelos ficam em cache local no primeiro uso.",
  "sunsam.voice.mode.ui": "Seguir idioma da interface ({language})",
  "sunsam.voice.mode.auto": "Detectar idioma falado automaticamente (tinylid)",
  "sunsam.voice.group.automatic": "Automático",
  "sunsam.voice.group.languages": "Idioma fixo",
  "sunsam.voice.modelLabel": "Modelo de voz local",
  "sunsam.voice.modelReady": "Pronto localmente · {file} ({size})",
  "sunsam.voice.modelNotDownloaded": "Ainda não baixado ({file}, ~{mb} MB) — baixa automaticamente no primeiro uso",
  "sunsam.voice.cacheTotal": "Cache: {size} ({count} arquivos)",
  "sunsam.voice.cacheEmpty": "Nenhum modelo local em cache ainda",
  "sunsam.voice.download": "Baixar modelo",
  "sunsam.voice.downloading": "Baixando… {pct}%",
  "sunsam.voice.downloadingIndeterminate": "Baixando modelo…",
  "sunsam.voice.downloaded": "Modelo de voz baixado e pronto offline.",
  "sunsam.voice.downloadFailed": "Não foi possível baixar o modelo de voz. Verifique sua conexão.",
  "sunsam.voice.clearCache": "Limpar cache",
  "sunsam.voice.cacheCleared": "Cache de modelos de voz limpo.",
  "sunsam.voice.toastDownloading": "Baixando modelo de voz ({language})… {pct}%",
  "sunsam.voice.toastPreparing": "Preparando modelo de voz ({language})…",
};

const FR: Record<string, string> = {
  "sunsam.voice.title": "Dictée vocale (TinyASR · local)",
  "sunsam.voice.description":
    "Reconnaissance vocale locale en WebAssembly. Aucun audio ne quitte votre ordinateur ; les modèles sont mis en cache localement à la première utilisation.",
  "sunsam.voice.mode.ui": "Suivre la langue de l’interface ({language})",
  "sunsam.voice.mode.auto": "Détecter automatiquement la langue parlée (tinylid)",
  "sunsam.voice.group.automatic": "Automatique",
  "sunsam.voice.group.languages": "Langue fixe",
  "sunsam.voice.modelLabel": "Modèle vocal local",
  "sunsam.voice.modelReady": "Prêt en local · {file} ({size})",
  "sunsam.voice.modelNotDownloaded": "Pas encore téléchargé ({file}, ~{mb} Mo) — téléchargé automatiquement au premier usage",
  "sunsam.voice.cacheTotal": "Cache : {size} ({count} fichiers)",
  "sunsam.voice.cacheEmpty": "Aucun modèle local en cache",
  "sunsam.voice.download": "Télécharger le modèle",
  "sunsam.voice.downloading": "Téléchargement… {pct}%",
  "sunsam.voice.downloadingIndeterminate": "Téléchargement du modèle…",
  "sunsam.voice.downloaded": "Modèle vocal téléchargé et prêt hors ligne.",
  "sunsam.voice.downloadFailed": "Impossible de télécharger le modèle vocal. Vérifiez votre connexion.",
  "sunsam.voice.clearCache": "Vider le cache",
  "sunsam.voice.cacheCleared": "Cache des modèles vocaux vidé.",
  "sunsam.voice.toastDownloading": "Téléchargement du modèle vocal ({language})… {pct}%",
  "sunsam.voice.toastPreparing": "Préparation du modèle vocal ({language})…",
};

const RU: Record<string, string> = {
  "sunsam.voice.title": "Голосовой ввод (TinyASR · локально)",
  "sunsam.voice.description":
    "Локальное распознавание речи в WebAssembly. Аудио не покидает компьютер; модели кэшируются на диске при первом использовании.",
  "sunsam.voice.mode.ui": "Как язык интерфейса ({language})",
  "sunsam.voice.mode.auto": "Автоопределение языка речи (tinylid)",
  "sunsam.voice.group.automatic": "Автоматически",
  "sunsam.voice.group.languages": "Фиксированный язык",
  "sunsam.voice.modelLabel": "Локальная речевая модель",
  "sunsam.voice.modelReady": "Готова локально · {file} ({size})",
  "sunsam.voice.modelNotDownloaded": "Ещё не скачана ({file}, ~{mb} МБ) — скачается при первом запуске",
  "sunsam.voice.cacheTotal": "Кэш: {size} ({count} файлов)",
  "sunsam.voice.cacheEmpty": "Локальный кэш моделей пуст",
  "sunsam.voice.download": "Скачать модель",
  "sunsam.voice.downloading": "Скачивание… {pct}%",
  "sunsam.voice.downloadingIndeterminate": "Скачивание модели…",
  "sunsam.voice.downloaded": "Речевая модель скачана и готова к работе офлайн.",
  "sunsam.voice.downloadFailed": "Не удалось скачать речевую модель. Проверьте подключение к сети.",
  "sunsam.voice.clearCache": "Очистить кэш",
  "sunsam.voice.cacheCleared": "Кэш речевых моделей очищен.",
  "sunsam.voice.toastDownloading": "Скачивание речевой модели ({language})… {pct}%",
  "sunsam.voice.toastPreparing": "Подготовка речевой модели ({language})…",
};

const ZH: Record<string, string> = {
  "sunsam.voice.title": "语音输入（TinyASR · 本地）",
  "sunsam.voice.description":
    "基于 WebAssembly 的本机离线语音识别。音频不会离开本机，语音模型在首次使用时自动下载并缓存在本地。",
  "sunsam.voice.mode.ui": "跟随界面语言（{language}）",
  "sunsam.voice.mode.auto": "自动检测口语语言（tinylid）",
  "sunsam.voice.group.automatic": "自动",
  "sunsam.voice.group.languages": "指定语言",
  "sunsam.voice.modelLabel": "本地语音模型",
  "sunsam.voice.modelReady": "已在本地就绪 · {file}（{size}）",
  "sunsam.voice.modelNotDownloaded": "尚未下载（{file}，约 {mb} MB）— 首次使用时自动下载",
  "sunsam.voice.cacheTotal": "缓存：{size}（{count} 个文件）",
  "sunsam.voice.cacheEmpty": "本地尚未缓存语音模型",
  "sunsam.voice.download": "下载模型",
  "sunsam.voice.downloading": "正在下载… {pct}%",
  "sunsam.voice.downloadingIndeterminate": "正在下载模型…",
  "sunsam.voice.downloaded": "语音模型已下载完成，可离线使用。",
  "sunsam.voice.downloadFailed": "语音模型下载失败，请检查网络连接。",
  "sunsam.voice.clearCache": "清除缓存",
  "sunsam.voice.cacheCleared": "语音模型缓存已清除。",
  "sunsam.voice.toastDownloading": "正在下载 {language} 语音模型… {pct}%",
  "sunsam.voice.toastPreparing": "正在准备 {language} 语音模型…",
};

const JA: Record<string, string> = {
  "sunsam.voice.title": "音声入力（TinyASR · ローカル）",
  "sunsam.voice.description":
    "WebAssembly で端末内実行される音声認識です。音声は外部送信されず、モデルは初回利用時にローカルキャッシュされます。",
  "sunsam.voice.mode.ui": "表示言語に合わせる（{language}）",
  "sunsam.voice.mode.auto": "話された言語を自動検出（tinylid）",
  "sunsam.voice.group.automatic": "自動",
  "sunsam.voice.group.languages": "言語を固定",
  "sunsam.voice.modelLabel": "ローカル音声モデル",
  "sunsam.voice.modelReady": "ローカル準備完了 · {file}（{size}）",
  "sunsam.voice.modelNotDownloaded": "未ダウンロード（{file}、約 {mb} MB）— 初回利用時に自動ダウンロード",
  "sunsam.voice.cacheTotal": "キャッシュ：{size}（{count} ファイル）",
  "sunsam.voice.cacheEmpty": "ローカルモデルは未キャッシュです",
  "sunsam.voice.download": "モデルをダウンロード",
  "sunsam.voice.downloading": "ダウンロード中… {pct}%",
  "sunsam.voice.downloadingIndeterminate": "モデルをダウンロード中…",
  "sunsam.voice.downloaded": "音声モデルのダウンロードが完了しました。",
  "sunsam.voice.downloadFailed": "音声モデルをダウンロードできませんでした。ネットワークを確認してください。",
  "sunsam.voice.clearCache": "キャッシュを削除",
  "sunsam.voice.cacheCleared": "音声モデルのキャッシュを削除しました。",
  "sunsam.voice.toastDownloading": "{language} の音声モデルをダウンロード中… {pct}%",
  "sunsam.voice.toastPreparing": "{language} の音声モデルを準備中…",
};

const KO: Record<string, string> = {
  "sunsam.voice.title": "음성 입력 (TinyASR · 로컬)",
  "sunsam.voice.description":
    "WebAssembly로 기기 내에서 실행되는 로컬 음성 인식입니다. 오디오가 외부로 전송되지 않으며 모델은 처음 사용할 때 로컬에 캐시됩니다.",
  "sunsam.voice.mode.ui": "인터페이스 언어 따르기 ({language})",
  "sunsam.voice.mode.auto": "말하는 언어 자동 감지 (tinylid)",
  "sunsam.voice.group.automatic": "자동",
  "sunsam.voice.group.languages": "언어 고정",
  "sunsam.voice.modelLabel": "로컬 음성 모델",
  "sunsam.voice.modelReady": "로컬 준비 완료 · {file} ({size})",
  "sunsam.voice.modelNotDownloaded": "아직 다운로드되지 않음 ({file}, 약 {mb} MB) — 첫 사용 시 자동 다운로드",
  "sunsam.voice.cacheTotal": "캐시: {size} ({count}개 파일)",
  "sunsam.voice.cacheEmpty": "캐시된 로컬 모델이 없습니다",
  "sunsam.voice.download": "모델 다운로드",
  "sunsam.voice.downloading": "다운로드 중… {pct}%",
  "sunsam.voice.downloadingIndeterminate": "모델 다운로드 중…",
  "sunsam.voice.downloaded": "음성 모델이 다운로드되어 오프라인으로 사용할 수 있습니다.",
  "sunsam.voice.downloadFailed": "음성 모델을 다운로드하지 못했습니다. 네트워크 연결을 확인하세요.",
  "sunsam.voice.clearCache": "캐시 지우기",
  "sunsam.voice.cacheCleared": "음성 모델 캐시가 지워졌습니다.",
  "sunsam.voice.toastDownloading": "{language} 음성 모델 다운로드 중… {pct}%",
  "sunsam.voice.toastPreparing": "{language} 음성 모델 준비 중…",
};

const TABLES: Record<Locale, Record<string, string>> = {
  "en-US": EN,
  "es-ES": ES,
  "pt-BR": PT,
  "fr-FR": FR,
  "ru-RU": RU,
  "zh-CN": ZH,
  "ja-JP": JA,
  "ko-KR": KO,
};

export function sunsamVoiceMessages(locale: string): Record<string, string> {
  return TABLES[locale as Locale] ?? EN;
}
