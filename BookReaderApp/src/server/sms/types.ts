export interface SmsProvider {
  /** Sends a one-time login code. Throws when the message could not be sent. */
  sendOtp(phoneNumber: string, code: string): Promise<void>;
}
