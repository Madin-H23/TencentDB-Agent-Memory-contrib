// hasNativeL1Hybrid 单一权威实现契约测试（架构降熵 B06）。
import { describe, it } from "vitest";
import assert from "node:assert/strict";
import type { IMemoryStore } from "../store/types.js";
import { hasNativeL1Hybrid } from "./native-hybrid.js";

const asStore = (v: unknown): IMemoryStore => v as IMemoryStore;

describe("hasNativeL1Hybrid：三条件能力探测", () => {
  it("① 三条件齐全 → true", () => {
    assert.equal(hasNativeL1Hybrid(asStore({
      getCapabilities: () => ({ nativeHybridSearch: true }),
      searchL1Hybrid: () => {},
    })), true);
  });
  it("② 缺 getCapabilities / 缺 searchL1Hybrid / flag false → false", () => {
    assert.equal(hasNativeL1Hybrid(asStore({ searchL1Hybrid: () => {} })), false);
    assert.equal(hasNativeL1Hybrid(asStore({ getCapabilities: () => ({ nativeHybridSearch: true }) })), false);
    assert.equal(hasNativeL1Hybrid(asStore({
      getCapabilities: () => ({ nativeHybridSearch: false }),
      searchL1Hybrid: () => {},
    })), false);
  });
  it("③ getCapabilities 非函数 → false（不抛）", () => {
    assert.equal(hasNativeL1Hybrid(asStore({ getCapabilities: "x", searchL1Hybrid: () => {} })), false);
    assert.equal(hasNativeL1Hybrid(asStore({})), false);
  });
});
