import type { SmsProvider } from "./types";

const ENDPOINT = "https://api.sms.ir/v1/send/verify";

/**
 * Sends the OTP through sms.ir's verify API using an approved template.
 * The template's variable (e.g. `#CODE#`) is named by `parameterName`, without the `#`s.
 */
export function smsIrSms(config: {
  apiKey: string;
  templateId: number;
  parameterName: string;
}): SmsProvider {
  return {
    async sendOtp(phoneNumber, code) {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "x-api-key": config.apiKey,
        },
        body: JSON.stringify({
          // The app stores 09xxxxxxxxx; sms.ir's verify examples use the 10-digit 9xxxxxxxxx form.
          mobile: phoneNumber.replace(/^0/, ""),
          templateId: config.templateId,
          parameters: [{ name: config.parameterName, value: code }],
        }),
        signal: AbortSignal.timeout(10_000),
      });

      const data = (await res.json().catch(() => null)) as {
        status?: number;
        message?: string;
      } | null;
      if (!res.ok || data?.status !== 1) {
        const reason = data?.message ?? "unknown error";
        throw new Error(
          `sms.ir send failed (HTTP ${res.status}, status ${data?.status ?? "-"}): ${reason}`,
        );
      }
    },
  };
}
