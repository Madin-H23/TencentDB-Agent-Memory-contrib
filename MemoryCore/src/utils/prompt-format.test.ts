// l1-prompt 序列化两函数单一权威实现契约测试（架构降熵 B09）。
import { describe, it } from "vitest";
import assert from "node:assert/strict";
import { stringifyValue, truncateText } from "./prompt-format.js";

describe("stringifyValue：值 → 提示词文本", () => {
  it("① null/undefined → 空串；字符串原样", () => {
    assert.equal(stringifyValue(null), "");
    assert.equal(stringifyValue(undefined), "");
    assert.equal(stringifyValue("abc"), "abc");
    assert.equal(stringifyValue(""), "");
  });
  it("② 对象/数组/数字 → JSON", () => {
    assert.equal(stringifyValue({ a: 1 }), '{"a":1}');
    assert.equal(stringifyValue([1, "x"]), '[1,"x"]');
    assert.equal(stringifyValue(42), "42");
    assert.equal(stringifyValue(true), "true");
  });
  it("③ 循环引用 → 回退 String(value) 不抛", () => {
    const o: Record<string, unknown> = {};
    o.self = o;
    assert.doesNotThrow(() => stringifyValue(o));
    assert.equal(stringifyValue(o), String(o));
  });
});

describe("truncateText：截断", () => {
  it("① 长度 ≤ maxLen 原样返回", () => {
    assert.equal(truncateText("abc", 3), "abc");
    assert.equal(truncateText("abc", 10), "abc");
    assert.equal(truncateText("", 0), "");
  });
  it("② 超长保留前 maxLen 个字符 + '...'", () => {
    assert.equal(truncateText("abcdef", 3), "abc...");
    assert.equal(truncateText("abcdef", 0), "...");
  });
  it("③ 中文按 UTF-16 码元切（与原实现一致）", () => {
    assert.equal(truncateText("一二三四五", 2), "一二...");
  });
});
