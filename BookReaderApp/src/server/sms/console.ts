import type { SmsProvider } from "./types";

/** Development provider: prints the code to the server log instead of sending an SMS. */
export const consoleSms: SmsProvider = {
  async sendOtp(phoneNumber, code) {
    console.info(`\n[sms:console] login code for ${phoneNumber}: ${code}\n`);
  },
};
