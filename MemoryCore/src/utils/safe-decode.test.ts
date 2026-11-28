// safeDecodeURIComponent 单一权威实现契约测试（架构降熵 B03）。
import { describe, it } from "vitest";
import assert from "node:assert/strict";
import { safeDecodeURIComponent } from "./safe-decode.js";

describe("safeDecodeURIComponent：解码失败原样返回", () => {
  it("① 正常百分号编码解码", () => {
    assert.equal(safeDecodeURIComponent("team%3Adefault%7Cagent%3Adefault"), "team:default|agent:default");
    assert.equal(safeDecodeURIComponent("%E6%B5%8B%E8%AF%95"), "测试");
  });
  it("② 非法 % 序列原样返回（不抛）", () => {
    for (const bad of ["%", "%ZZ", "%E6%B5", "abc%"]) assert.equal(safeDecodeURIComponent(bad), bad);
  });
  it("③ 普通串原样返回", () => {
    assert.equal(safeDecodeURIComponent("plain-text"), "plain-text");
    assert.equal(safeDecodeURIComponent(""), "");
  });
});
