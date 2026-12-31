/* oxlint-disable eslint(max-lines) -- textos de PIN LAN, HTTPS local y guía de firewall en los 8 idiomas de la app. */
import type { Locale } from "@zcode/shared";

const EN: Record<string, string> = {
  "sunsam.remote.pin.title": "LAN pairing PIN",
  "sunsam.remote.pin.description":
    "Enter this 6-digit PIN on your phone after scanning the QR so other devices on your network cannot connect.",
  "sunsam.remote.pin.regenerate": "New PIN",
  "sunsam.remote.pin.regenerated": "New pairing PIN generated.",
  "sunsam.remote.pin.revoke": "Disconnect phones ({count})",
  "sunsam.remote.pin.revoked": "All paired phones were disconnected. Scan and enter the new PIN to reconnect.",
  "sunsam.remote.firewall.title": "Phone cannot connect? Allow port {port} in your firewall",
  "sunsam.remote.firewall.description":
    "Your computer's firewall may block incoming LAN connections on TCP port {port}. Run this command to allow mobile remote control:",
  "sunsam.remote.firewall.copy": "Copy command",
  "sunsam.remote.firewall.copied": "Firewall command copied.",
  "sunsam.remote.https.hint":
    "Local HTTPS is enabled so live microphone dictation works in your mobile browser. On first visit, accept the local certificate warning (Advanced → Proceed).",
  "sunsam.voice.error.insecureContext":
    "Live microphone requires HTTPS. Open the remote control link over https:// and accept the local certificate.",
};

const ES: Record<string, string> = {
  "sunsam.remote.pin.title": "PIN de emparejamiento en LAN",
  "sunsam.remote.pin.description":
    "Introduce este PIN de 6 dígitos en tu teléfono tras escanear el QR para evitar que otros equipos de tu red se conecten.",
  "sunsam.remote.pin.regenerate": "Nuevo PIN",
  "sunsam.remote.pin.regenerated": "Se generó un nuevo PIN de emparejamiento.",
  "sunsam.remote.pin.revoke": "Desconectar móviles ({count})",
  "sunsam.remote.pin.revoked":
    "Se desconectaron todos los teléfonos emparejados. Escanea e introduce el nuevo PIN para volver a conectar.",
  "sunsam.remote.firewall.title": "¿El móvil no conecta? Permite el puerto {port} en el firewall",
  "sunsam.remote.firewall.description":
    "El firewall de tu equipo puede bloquear las conexiones entrantes de la red local en el puerto TCP {port}. Ejecuta este comando para permitir el control remoto:",
  "sunsam.remote.firewall.copy": "Copiar comando",
  "sunsam.remote.firewall.copied": "Comando de firewall copiado.",
  "sunsam.remote.https.hint":
    "HTTPS local activado para que el dictado con micrófono en vivo funcione en tu móvil. En la primera visita acepta el certificado local (Avanzado → Continuar).",
  "sunsam.voice.error.insecureContext":
    "El micrófono en vivo requiere HTTPS. Abre el enlace de control remoto con https:// y acepta el certificado local.",
};

const PT: Record<string, string> = {
  "sunsam.remote.pin.title": "PIN de pareamento na LAN",
  "sunsam.remote.pin.description":
    "Digite este PIN de 6 dígitos no celular após escanear o QR para impedir que outros dispositivos da rede se conectem.",
  "sunsam.remote.pin.regenerate": "Novo PIN",
  "sunsam.remote.pin.regenerated": "Novo PIN de pareamento gerado.",
  "sunsam.remote.pin.revoke": "Desconectar celulares ({count})",
  "sunsam.remote.pin.revoked": "Todos os celulares pareados foram desconectados. Use o novo PIN para reconectar.",
  "sunsam.remote.firewall.title": "O celular não conecta? Libere a porta {port} no firewall",
  "sunsam.remote.firewall.description":
    "O firewall do computador pode bloquear conexões LAN na porta TCP {port}. Execute este comando para permitir o controle remoto:",
  "sunsam.remote.firewall.copy": "Copiar comando",
  "sunsam.remote.firewall.copied": "Comando de firewall copiado.",
  "sunsam.remote.https.hint":
    "HTTPS local ativado para que o ditado por microfone ao vivo funcione no celular. Na primeira visita, aceite o certificado local (Avançado → Continuar).",
  "sunsam.voice.error.insecureContext":
    "O microfone ao vivo exige HTTPS. Abra o link de controle remoto em https:// e aceite o certificado local.",
};

const FR: Record<string, string> = {
  "sunsam.remote.pin.title": "Code PIN d’appairage LAN",
  "sunsam.remote.pin.description":
    "Saisissez ce code PIN à 6 chiffres sur votre téléphone après avoir scanné le QR afin d’empêcher d’autres appareils du réseau de se connecter.",
  "sunsam.remote.pin.regenerate": "Nouveau PIN",
  "sunsam.remote.pin.regenerated": "Nouveau code PIN généré.",
  "sunsam.remote.pin.revoke": "Déconnecter les téléphones ({count})",
  "sunsam.remote.pin.revoked": "Tous les téléphones appairés ont été déconnectés. Utilisez le nouveau PIN.",
  "sunsam.remote.firewall.title": "Le téléphone ne se connecte pas ? Autorisez le port {port} dans le pare-feu",
  "sunsam.remote.firewall.description":
    "Le pare-feu de votre ordinateur peut bloquer les connexions LAN entrantes sur le port TCP {port}. Exécutez cette commande :",
  "sunsam.remote.firewall.copy": "Copier la commande",
  "sunsam.remote.firewall.copied": "Commande pare-feu copiée.",
  "sunsam.remote.https.hint":
    "HTTPS local activé pour permettre la dictée vocale en direct sur mobile. Lors de la première visite, acceptez le certificat local (Paramètres avancés → Continuer).",
  "sunsam.voice.error.insecureContext":
    "Le microphone en direct nécessite HTTPS. Ouvrez le lien en https:// et acceptez le certificat local.",
};

const RU: Record<string, string> = {
  "sunsam.remote.pin.title": "PIN-код сопряжения в LAN",
  "sunsam.remote.pin.description":
    "Введите этот 6-значный PIN на телефоне после сканирования QR, чтобы другие устройства в сети не смогли подключиться.",
  "sunsam.remote.pin.regenerate": "Новый PIN",
  "sunsam.remote.pin.regenerated": "Создан новый PIN-код сопряжения.",
  "sunsam.remote.pin.revoke": "Отключить телефоны ({count})",
  "sunsam.remote.pin.revoked": "Все подключённые телефоны отключены. Используйте новый PIN для повторного входа.",
  "sunsam.remote.firewall.title": "Телефон не подключается? Откройте порт {port} в брандмауэре",
  "sunsam.remote.firewall.description":
    "Брандмауэр компьютера может блокировать входящие LAN-подключения на TCP-порт {port}. Выполните эту команду:",
  "sunsam.remote.firewall.copy": "Копировать команду",
  "sunsam.remote.firewall.copied": "Команда брандмауэра скопирована.",
  "sunsam.remote.https.hint":
    "Включён локальный HTTPS для работы микрофона в браузере телефона. При первом открытии примите локальный сертификат (Дополнительно → Перейти).",
  "sunsam.voice.error.insecureContext":
    "Для микрофона нужен HTTPS. Откройте ссылку по https:// и примите локальный сертификат.",
};

const ZH: Record<string, string> = {
  "sunsam.remote.pin.title": "局域网配对 PIN 码",
  "sunsam.remote.pin.description":
    "扫码后请在手机上输入此 6 位 PIN 码，防止同一局域网中的其他设备擅自连接。",
  "sunsam.remote.pin.regenerate": "更换 PIN",
  "sunsam.remote.pin.regenerated": "已生成新的配对 PIN 码。",
  "sunsam.remote.pin.revoke": "断开已配对手机（{count}）",
  "sunsam.remote.pin.revoked": "已断开所有已配对手机，请重新扫码并输入新 PIN 码。",
  "sunsam.remote.firewall.title": "手机无法连接？请在防火墙放行端口 {port}",
  "sunsam.remote.firewall.description":
    "电脑防火墙可能会拦截局域网对 TCP 端口 {port} 的入站连接，可运行以下命令放行：",
  "sunsam.remote.firewall.copy": "复制命令",
  "sunsam.remote.firewall.copied": "已复制防火墙命令。",
  "sunsam.remote.https.hint":
    "已启用本地 HTTPS，使手机浏览器支持实时麦克风语音输入。首次打开时请接受本地证书提示（高级 → 继续访问）。",
  "sunsam.voice.error.insecureContext":
    "实时麦克风需要 HTTPS。请使用 https:// 打开远程控制链接并接受本地证书。",
};

const JA: Record<string, string> = {
  "sunsam.remote.pin.title": "LAN ペアリング PIN",
  "sunsam.remote.pin.description":
    "QR を読み取った後、スマホでこの 6 桁の PIN を入力すると、同じネットワーク内の他端末からの接続を防げます。",
  "sunsam.remote.pin.regenerate": "PIN を再生成",
  "sunsam.remote.pin.regenerated": "新しいペアリング PIN を生成しました。",
  "sunsam.remote.pin.revoke": "接続済みスマホを解除 ({count})",
  "sunsam.remote.pin.revoked": "ペアリング済みのスマホをすべて切断しました。新しい PIN で再接続してください。",
  "sunsam.remote.firewall.title": "スマホが接続できない場合はファイアウォールでポート {port} を許可",
  "sunsam.remote.firewall.description":
    "ファイアウォールが TCP ポート {port} への LAN 接続をブロックしている可能性があります。次のコマンドを実行してください：",
  "sunsam.remote.firewall.copy": "コマンドをコピー",
  "sunsam.remote.firewall.copied": "ファイアウォールコマンドをコピーしました。",
  "sunsam.remote.https.hint":
    "スマホブラウザでリアルタイム音声入力を使えるようローカル HTTPS を有効にしています。初回アクセス時はローカル証明書の警告を許可してください（詳細設定 → 続行）。",
  "sunsam.voice.error.insecureContext":
    "ライブマイクには HTTPS が必要です。https:// で開きローカル証明書を許可してください。",
};

const KO: Record<string, string> = {
  "sunsam.remote.pin.title": "LAN 페어링 PIN",
  "sunsam.remote.pin.description":
    "QR 코드를 스캔한 뒤 휴대폰에 이 6자리 PIN을 입력하면 같은 네트워크의 다른 기기 연결을 차단할 수 있습니다.",
  "sunsam.remote.pin.regenerate": "새 PIN",
  "sunsam.remote.pin.regenerated": "새 페어링 PIN이 생성되었습니다.",
  "sunsam.remote.pin.revoke": "연결된 휴대폰 해제 ({count})",
  "sunsam.remote.pin.revoked": "페어링된 모든 휴대폰 연결이 해제되었습니다. 새 PIN으로 다시 연결하세요.",
  "sunsam.remote.firewall.title": "휴대폰이 연결되지 않나요? 방화벽에서 포트 {port} 허용",
  "sunsam.remote.firewall.description":
    "컴퓨터 방화벽이 TCP 포트 {port}의 LAN 수신 연결을 차단할 수 있습니다. 아래 명령을 실행하세요:",
  "sunsam.remote.firewall.copy": "명령 복사",
  "sunsam.remote.firewall.copied": "방화벽 명령이 복사되었습니다.",
  "sunsam.remote.https.hint":
    "모바일 브라우저에서 실시간 마이크 음성 입력을 사용하도록 로컬 HTTPS가 활성화되어 있습니다. 첫 방문 시 로컬 인증서 경고를 허용하세요(고급 → 계속).",
  "sunsam.voice.error.insecureContext":
    "실시간 마이크에는 HTTPS가 필요합니다. https:// 링크로 열고 로컬 인증서를 허용하세요.",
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

export function sunsamRemoteLanMessages(locale: string): Record<string, string> {
  return TABLES[locale as Locale] ?? EN;
}
