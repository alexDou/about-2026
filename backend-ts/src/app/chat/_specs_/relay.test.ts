import { beforeEach, describe, expect, it, vi } from "vitest";
import { relay } from "../relay";
import { DELTA, DONE, ERROR, WITHDRAWN, breakingStream, streamOf } from "./streams";

const warn = vi.spyOn(console, "warn");

beforeEach(() => {
  warn.mockReset().mockReturnValue();
});

async function relayed(answer: ReadableStream<Uint8Array>): Promise<string> {
  return new Response(relay(answer)).text();
}

describe("relay", () => {
  it("passes a whole answer on unchanged", async () => {
    expect(await relayed(streamOf(DELTA, DONE))).toBe(DELTA + DONE);
    expect(warn).not.toHaveBeenCalled();
  });

  it("passes each event on as it arrives", async () => {
    const { readable, writable } = new TransformStream<Uint8Array, Uint8Array>();
    const writer = writable.getWriter();
    const reader = relay(readable).getReader();
    const encoder = new TextEncoder();
    const decoder = new TextDecoder();

    const first = reader.read();
    await writer.write(encoder.encode(DELTA));
    expect(decoder.decode((await first).value)).toBe(DELTA);

    const second = reader.read();
    await writer.write(encoder.encode(DONE));
    expect(decoder.decode((await second).value)).toBe(DONE);
  });

  it("takes events cut anywhere, inside a character too", async () => {
    const bytes = Array.from(new TextEncoder().encode(DELTA + DONE), (byte) => Uint8Array.of(byte));
    expect(await relayed(streamOf(...bytes))).toBe(DELTA + DONE);
  });

  it("ends an answer that breaks with an error event", async () => {
    expect(await relayed(breakingStream(DELTA))).toBe(DELTA + ERROR);
    expect(warn).toHaveBeenCalledExactlyOnceWith("The Agent's stream broke");
  });

  it("ends an answer that stops without a last event with an error event", async () => {
    expect(await relayed(streamOf(DELTA + WITHDRAWN))).toBe(DELTA + WITHDRAWN + ERROR);
    expect(warn).toHaveBeenCalledExactlyOnceWith("The Agent's answer stopped without a last event");
    expect(await relayed(streamOf())).toBe(ERROR);
  });

  it("never passes half an event on, which would swallow the error event", async () => {
    expect(await relayed(breakingStream(DELTA + DONE.slice(0, 20)))).toBe(DELTA + ERROR);
  });

  it.each([DONE, ERROR])("adds nothing after the last event %j", async (last) => {
    expect(await relayed(streamOf(DELTA + last))).toBe(DELTA + last);
    expect(warn).not.toHaveBeenCalled();
  });

  it("only logs a stream that breaks after the last event", async () => {
    expect(await relayed(breakingStream(DELTA + DONE))).toBe(DELTA + DONE);
    expect(warn).toHaveBeenCalledExactlyOnceWith("The Agent's stream broke");
  });

  it("does not take the name of a last event inside an answer for one", async () => {
    const quoting = `event: delta\ndata: {"text":"event: done\\n"}\n\n`;
    expect(await relayed(streamOf(quoting))).toBe(quoting + ERROR);
  });

  it("stops the Agent when the Visitor leaves, also while it waits for more", async () => {
    const cancel = vi.fn<(reason: unknown) => void>();
    const reader = relay(new ReadableStream<Uint8Array>({ cancel })).getReader();
    const pending = reader.read();
    await reader.cancel("left");
    expect((await pending).done).toBe(true);
    expect(cancel).toHaveBeenCalledExactlyOnceWith("left");
    expect(warn).not.toHaveBeenCalled();
  });
});
