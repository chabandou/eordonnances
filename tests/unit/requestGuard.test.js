import { describe, expect, it } from "bun:test";
import { isJsonRequest, isSameOrigin } from "../../app/libs/requestGuard.js";

const h = (values) => new Headers(values);

describe("write guard", () => {
  it("accepts the app's own pages and non-browser clients", () => {
    expect(isSameOrigin(h({ "sec-fetch-site": "same-origin" }))).toBe(true);
    expect(isSameOrigin(h({ origin: "http://a.test", host: "a.test" }))).toBe(true);
    expect(isSameOrigin(h({}))).toBe(true);
  });

  it("refuses other origins", () => {
    expect(isSameOrigin(h({ "sec-fetch-site": "cross-site" }))).toBe(false);
    expect(isSameOrigin(h({ "sec-fetch-site": "same-site" }))).toBe(false);
    expect(isSameOrigin(h({ origin: "http://evil.test", host: "a.test" }))).toBe(false);
    expect(isSameOrigin(h({ origin: "null", host: "a.test" }))).toBe(false);
  });

  it("requires a JSON content type", () => {
    expect(isJsonRequest(h({ "content-type": "application/json; charset=utf-8" }))).toBe(true);
    expect(isJsonRequest(h({ "content-type": "text/plain" }))).toBe(false);
  });
});
