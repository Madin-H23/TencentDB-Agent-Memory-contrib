// countCjkChars 单一权威实现契约测试（架构降熵 B09）。
import { describe, it } from "vitest";
import assert from "node:assert/strict";
import { countCjkChars } from "./cjk.js";

describe("countCjkChars：CJK 码点计数（U+4E00-9FFF / U+3400-4DBF / U+F900-FAFF）", () => {
  it("① 三段范围边界精确", () => {
    assert.equal(countCjkChars("\u4e00"), 1, "0x4E00 起始含");
    assert.equal(countCjkChars("\u9fff"), 1, "0x9FFF 末尾含");
    assert.equal(countCjkChars("\u9e00"), 1);
    assert.equal(countCjkChars("\ua000"), 0, "0xA000 越界不含");
    assert.equal(countCjkChars("\u3400"), 1, "0x3400 扩展A 起始含");
    assert.equal(countCjkChars("\u4dbf"), 1, "0x4DBF 扩展A 末尾含");
    assert.equal(countCjkChars("\u4dc0"), 0, "0x4DC0 越界不含");
    assert.equal(countCjkChars("\uf900"), 1, "0xF900 兼容区 起始含");
    assert.equal(countCjkChars("\ufaff"), 1, "0xFAFF 兼容区 末尾含");
    assert.equal(countCjkChars("\ufb00"), 0, "0xFB00 越界不含");
  });
  it("② 混合文本按码点计数：ASCII/emoji 不计、CJK 计", () => {
    assert.equal(countCjkChars("abc一二三"), 3);
    assert.equal(countCjkChars("😀一二"), 2, "emoji 是代理对，for-of 按码点迭代不计");
    assert.equal(countCjkChars(""), 0);
    assert.equal(countCjkChars("hello"), 0);
  });
  it("③ 与独立参考实现一致（多随机样本）", () => {
    const ref = (t: string): number => {
      let n = 0;
      for (const ch of t) {
        const c = ch.codePointAt(0)!;
        if ((c >= 0x4e00 && c <= 0x9fff) || (c >= 0x3400 && c <= 0x4dbf) || (c >= 0xf900 && c <= 0xfaff)) n++;
      }
      return n;
    };
    const samples = ["测试场景内容", "混合abc中文字符123", "\u4dbf\u4e00\u9fff\uf900\ufaff", "𠀀𠀁"];
    for (const s of samples) assert.equal(countCjkChars(s), ref(s), JSON.stringify(s));
  });
});
