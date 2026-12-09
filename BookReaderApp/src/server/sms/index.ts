import type { Env } from "@/env";
import { consoleSms } from "./console";
import { melipayamakSms } from "./melipayamak";
import { smsIrSms } from "./smsir";
import type { SmsProvider } from "./types";

export type { SmsProvider } from "./types";

export function createSmsProvider(env: Env): SmsProvider {
  if (env.SMS_PROVIDER === "melipayamak") {
    return melipayamakSms({
      username: env.MELIPAYAMAK_USERNAME!,
      password: env.MELIPAYAMAK_PASSWORD!,
      patternId: env.MELIPAYAMAK_PATTERN_ID!,
    });
  }
  if (env.SMS_PROVIDER === "smsir") {
    return smsIrSms({
      apiKey: env.SMSIR_API_KEY!,
      templateId: env.SMSIR_TEMPLATE_ID!,
      parameterName: env.SMSIR_PARAMETER_NAME,
    });
  }
  return consoleSms;
}
