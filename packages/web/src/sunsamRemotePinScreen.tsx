/**
 * Sunsam: pantalla de emparejamiento con PIN de 6 dígitos en la página móvil LAN.
 * Se muestra cuando el teléfono aún no tiene un token válido emitido por el equipo de escritorio.
 */
import { useState, type FormEvent } from "react";

interface PinCopy {
  title: string;
  subtitle: string;
  placeholder: string;
  submit: string;
  submitting: string;
  invalidPin: (remaining?: number) => string;
  rateLimited: (seconds?: number) => string;
  networkError: string;
}

function getPinCopy(lang: string): PinCopy {
  const lower = lang.toLowerCase();
  if (lower.startsWith("es")) {
    return {
      title: "Emparejar con Sunsam Code",
      subtitle: "Introduce el PIN de 6 dígitos que aparece debajo del código QR en tu computador.",
      placeholder: "000 000",
      submit: "Conectar",
      submitting: "Verificando…",
      invalidPin: (n) =>
        typeof n === "number"
          ? `PIN incorrecto. Te quedan ${n} intentos.`
          : "PIN incorrecto. Revisa el código en tu computador.",
      rateLimited: (s) =>
        typeof s === "number"
          ? `Demasiados intentos. Espera ${s} s o genera un nuevo PIN en el escritorio.`
          : "Demasiados intentos. Espera unos minutos o genera un nuevo PIN en el escritorio.",
      networkError: "No se pudo contactar con Sunsam Code en este equipo. Comprueba el Wi-Fi y el firewall.",
    };
  }
  if (lower.startsWith("pt")) {
    return {
      title: "Parear com Sunsam Code",
      subtitle: "Digite o PIN de 6 dígitos exibido abaixo do QR code no seu computador.",
      placeholder: "000 000",
      submit: "Conectar",
      submitting: "Verificando…",
      invalidPin: (n) =>
        typeof n === "number" ? `PIN incorreto. Restam ${n} tentativas.` : "PIN incorreto.",
      rateLimited: () => "Muitas tentativas. Aguarde ou gere um novo PIN no computador.",
      networkError: "Não foi possível conectar ao Sunsam Code. Verifique o Wi-Fi e o firewall.",
    };
  }
  if (lower.startsWith("fr")) {
    return {
      title: "Appairer avec Sunsam Code",
      subtitle: "Saisissez le code PIN à 6 chiffres affiché sous le QR code sur votre ordinateur.",
      placeholder: "000 000",
      submit: "Connecter",
      submitting: "Vérification…",
      invalidPin: (n) =>
        typeof n === "number" ? `Code PIN incorrect (${n} essais restants).` : "Code PIN incorrect.",
      rateLimited: () => "Trop de tentatives. Patientez ou générez un nouveau PIN sur le bureau.",
      networkError: "Impossible de joindre Sunsam Code. Vérifiez le Wi-Fi et le pare-feu.",
    };
  }
  if (lower.startsWith("ru")) {
    return {
      title: "Подключение к Sunsam Code",
      subtitle: "Введите 6-значный PIN-код под QR-кодом на экране компьютера.",
      placeholder: "000 000",
      submit: "Подключить",
      submitting: "Проверка…",
      invalidPin: (n) =>
        typeof n === "number" ? `Неверный PIN. Осталось попыток: ${n}.` : "Неверный PIN.",
      rateLimited: () => "Слишком много попыток. Подождите или создайте новый PIN на компьютере.",
      networkError: "Не удалось связаться с Sunsam Code. Проверьте Wi-Fi и брандмауэр.",
    };
  }
  if (lower.startsWith("zh")) {
    return {
      title: "配对 Sunsam Code",
      subtitle: "请输入电脑端二维码下方显示的 6 位配对 PIN 码。",
      placeholder: "000 000",
      submit: "连接",
      submitting: "正在验证…",
      invalidPin: (n) =>
        typeof n === "number" ? `PIN 码错误，剩余 ${n} 次尝试。` : "PIN 码错误，请重新输入。",
      rateLimited: () => "尝试次数过多，请稍后再试或在电脑端重新生成 PIN 码。",
      networkError: "无法连接到电脑上的 Sunsam Code，请检查局域网与防火墙设置。",
    };
  }
  if (lower.startsWith("ja")) {
    return {
      title: "Sunsam Code とペアリング",
      subtitle: "パソコンの QR コード下に表示されている 6 桁の PIN を入力してください。",
      placeholder: "000 000",
      submit: "接続",
      submitting: "確認中…",
      invalidPin: (n) =>
        typeof n === "number" ? `PIN が違います（残り ${n} 回）。` : "PIN が違います。",
      rateLimited: () => "試行回数が多すぎます。しばらく待つか新しい PIN を生成してください。",
      networkError: "パソコンの Sunsam Code に接続できません。Wi-Fi とファイアウォールを確認してください。",
    };
  }
  if (lower.startsWith("ko")) {
    return {
      title: "Sunsam Code 페어링",
      subtitle: "컴퓨터의 QR 코드 아래에 표시된 6자리 PIN을 입력하세요.",
      placeholder: "000 000",
      submit: "연결",
      submitting: "확인 중…",
      invalidPin: (n) =>
        typeof n === "number" ? `PIN이 올바르지 않습니다 (남은 시도: ${n}회).` : "PIN이 올바르지 않습니다.",
      rateLimited: () => "시도 횟수가 너무 많습니다. 잠시 후 다시 시도하거나 새 PIN을 생성하세요.",
      networkError: "컴퓨터의 Sunsam Code에 연결할 수 없습니다. Wi-Fi 및 방화벽을 확인하세요.",
    };
  }
  return {
    title: "Pair with Sunsam Code",
    subtitle: "Enter the 6-digit PIN shown below the QR code on your computer.",
    placeholder: "000 000",
    submit: "Connect",
    submitting: "Verifying…",
    invalidPin: (n) =>
      typeof n === "number"
        ? `Incorrect PIN. ${n} attempts remaining.`
        : "Incorrect PIN. Check the code on your computer.",
    rateLimited: (s) =>
      typeof s === "number"
        ? `Too many attempts. Wait ${s}s or generate a new PIN on desktop.`
        : "Too many attempts. Wait a few minutes or generate a new PIN on desktop.",
    networkError: "Could not reach Sunsam Code on this computer. Check your Wi-Fi and firewall.",
  };
}

export function SunsamRemotePinScreen({
  origin,
  pairId,
  onPaired,
}: {
  origin: string;
  pairId: string | null;
  onPaired: (token: string) => void;
}) {
  const copy = getPinCopy(typeof navigator === "undefined" ? "en" : navigator.language);
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const digits = pin.replace(/\D/g, "").slice(0, 6);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (digits.length !== 6 || busy) return;
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(`${origin}/api/v1/sunsam/pair`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: digits, ...(pairId ? { pairId } : {}) }),
      });
      const body = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        token?: string;
        error?: string;
        remainingAttempts?: number;
        retryAfterSec?: number;
      };
      if (response.ok && body.ok && typeof body.token === "string") {
        onPaired(body.token);
        return;
      }
      if (response.status === 429 || body.error === "rate_limited") {
        setError(copy.rateLimited(body.retryAfterSec));
      } else {
        setError(copy.invalidPin(body.remainingAttempts));
      }
    } catch {
      setError(copy.networkError);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-[#121212] px-4 text-[#f5f5f5]">
      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="w-full max-w-sm space-y-5 rounded-2xl border border-white/10 bg-[#1b1b1b] p-6 shadow-xl"
      >
        <div className="space-y-1.5 text-center">
          <h1 className="text-lg font-semibold text-white">{copy.title}</h1>
          <p className="text-sm leading-relaxed text-white/65">{copy.subtitle}</p>
        </div>
        <div className="space-y-2">
          <input
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus
            maxLength={7}
            placeholder={copy.placeholder}
            value={digits.length > 3 ? `${digits.slice(0, 3)} ${digits.slice(3)}` : digits}
            onChange={(e) => {
              setPin(e.target.value.replace(/\D/g, "").slice(0, 6));
              if (error) setError(null);
            }}
            className="h-14 w-full rounded-xl border border-white/15 bg-[#121212] text-center font-mono text-2xl font-bold tracking-[0.28em] text-white outline-none focus:border-white/40"
          />
          {error ? <p className="text-center text-xs text-red-400">{error}</p> : null}
        </div>
        <button
          type="submit"
          disabled={digits.length !== 6 || busy}
          className="h-11 w-full rounded-xl bg-white text-sm font-medium text-black transition-opacity disabled:opacity-40"
        >
          {busy ? copy.submitting : copy.submit}
        </button>
      </form>
    </div>
  );
}
