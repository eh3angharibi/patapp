import type { SmsProvider } from "./types";

const ENDPOINT = "https://rest.payamak-panel.com/api/SendSMS/BaseServiceNumber";

/**
 * Sends the OTP through Melipayamak's shared service line using an approved pattern.
 * The pattern must contain exactly one variable, which receives the code.
 */
export function melipayamakSms(config: {
  username: string;
  password: string;
  patternId: number;
}): SmsProvider {
  return {
    async sendOtp(phoneNumber, code) {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: config.username,
          password: config.password,
          bodyId: config.patternId,
          to: phoneNumber,
          text: code,
        }),
        signal: AbortSignal.timeout(10_000),
      });
      if (!res.ok) throw new Error(`Melipayamak HTTP ${res.status}`);

      const data = (await res.json()) as {
        Value?: string;
        RetStatus?: number;
        StrRetStatus?: string;
      };
      // On success `Value` is the message id (a long number); on failure it is a short error code.
      const value = String(data.Value ?? "");
      if (data.RetStatus !== 1 || value.length <= 3) {
        const reason = data.StrRetStatus ?? "unknown error";
        throw new Error(
          `Melipayamak send failed (code ${value}): ${reason}. See the panel docs for the code.`,
        );
      }
    },
  };
}
