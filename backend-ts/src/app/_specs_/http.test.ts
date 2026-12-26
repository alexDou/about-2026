import { describe, expect, it } from "vitest";
import { readJson } from "../http";

function read(body: BodyInit): Promise<unknown> {
  return readJson(new Request("https://site.example", { method: "POST", body }));
}

describe("readJson", () => {
  it("reads the value", async () => {
    expect(await read('{"name":"Grüße 😀"}')).toEqual({ name: "Grüße 😀" });
    expect(await read(String.raw`{"name":"\ud83d\ude00"}`)).toEqual({ name: "😀" });
  });

  it.each(["", "not json", '{"name":'])("has no value for %j", async (body) => {
    expect(await read(body)).toBeUndefined();
  });

  it("refuses half a character, which nothing after the Worker can encode", async () => {
    expect(await read(String.raw`{"name":"\ud800"}`)).toBeUndefined();
    expect(await read(String.raw`{"a":[{"name":"x\udc00"}]}`)).toBeUndefined();
  });

  it("refuses bytes that are not UTF-8 instead of repairing them", async () => {
    expect(await read(new Uint8Array([0x22, 0xff, 0x22]))).toBeUndefined();
  });
});
