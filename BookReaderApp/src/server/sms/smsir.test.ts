import { afterEach, describe, expect, it, vi } from "vitest";
import { smsIrSms } from "./smsir";

const sms = smsIrSms({ apiKey: "key-123", templateId: 456, parameterName: "CODE" });

function mockFetch(status: number, body: unknown) {
  const fn = vi.fn(async () => new Response(JSON.stringify(body), { status }));
  vi.stubGlobal("fetch", fn);
  return fn;
}

afterEach(() => vi.unstubAllGlobals());

describe("sms.ir provider", () => {
  it("posts the code to the verify API with the template and api key", async () => {
    const fetch = mockFetch(200, { status: 1, message: "موفق", data: { messageId: 1 } });

    await sms.sendOtp("09121234567", "12345");

    const [url, init] = fetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.sms.ir/v1/send/verify");
    expect(init.method).toBe("POST");
    expect((init.headers as Record<string, string>)["x-api-key"]).toBe("key-123");
    expect(JSON.parse(init.body as string)).toEqual({
      mobile: "9121234567",
      templateId: 456,
      parameters: [{ name: "CODE", value: "12345" }],
    });
  });

  it("throws with sms.ir's message when the send is rejected", async () => {
    mockFetch(400, { status: 0, message: "قالب یافت نشد" });
    await expect(sms.sendOtp("09121234567", "1")).rejects.toThrow("قالب یافت نشد");
  });

  it("throws when the API key is wrong", async () => {
    mockFetch(401, { status: 0, message: "unauthorized" });
    await expect(sms.sendOtp("09121234567", "1")).rejects.toThrow("HTTP 401");
  });
});
