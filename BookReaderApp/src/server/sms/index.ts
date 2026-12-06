import type { Env } from "@/env";
import { consoleSms } from "./console";
import { melipayamakSms } from "./melipayamak";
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
  return consoleSms;
}
