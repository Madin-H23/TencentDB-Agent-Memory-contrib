// 注入边界标签权威名表契约测试（架构降熵 B10 / S01 前置票）。
// 目标：把三处硬编码收敛为单一常量来源，且**行为逐字节不变**。
import { describe, it } from "vitest";
import assert from "node:assert/strict";
import { MEMORY_TAG, STRIP_PATTERNS, ESCAPE_TAG_NAMES, ESCAPE_TAG_PATTERN } from "./memory-tags.js";
import { sanitizeText, escapeXmlTags } from "./sanitize.js";

describe("STRIP_PATTERNS：与历史字面量 source/flags 逐字节相同", () => {
  it("① 4 条剥离正则的 source 与 flags 精确相等（顺序=历史实现）", () => {
    const legacy: Array<[RegExp, string]> = [
      [/<relevant-memories>[\s\S]*?<\/relevant-memories>/g, "relevant-memories"],
      [/<user-persona>[\s\S]*?<\/user-persona>/g, "user-persona"],
      [/<relevant-scenes>[\s\S]*?<\/relevant-scenes>/g, "relevant-scenes"],
      [/<scene-navigation>[\s\S]*?<\/scene-navigation>/g, "scene-navigation"],
    ];
    assert.equal(STRIP_PATTERNS.length, legacy.length);
    legacy.forEach(([re, tag], i) => {
      assert.equal(STRIP_PATTERNS[i]!.tag, tag, `第 ${i} 个标签名`);
      assert.equal(STRIP_PATTERNS[i]!.re.source, re.source, `${tag} source`);
      assert.equal(STRIP_PATTERNS[i]!.re.flags, re.flags, `${tag} flags`);
    });
  });
});

describe("sanitizeText：剥离行为不变", () => {
  it("② 4 个注入块被整块剥离，前后文本保留", () => {
    for (const tag of ["relevant-memories", "user-persona", "relevant-scenes", "scene-navigation"]) {
      assert.equal(sanitizeText(`前<${tag}>中间</${tag}>后`), "前后", tag);
    }
  });
  it("③ memory-tools-guide 不被剥离（core 当前行为，保持至产品决策）", () => {
    const s = "前<memory-tools-guide>指南</memory-tools-guide>后";
    assert.equal(sanitizeText(s), s);
  });
  it("④b 边界：空串、多行块、同标签多块、未闭合标签", () => {
    assert.equal(sanitizeText(""), "");
    const multi = "A<relevant-memories>line1\nline2</relevant-memories>B<relevant-memories>2</relevant-memories>C";
    assert.equal(sanitizeText(multi), "ABC");
    // 未闭合标签不剥离（正则要求闭合标签，历史行为）
    assert.equal(sanitizeText("<relevant-memories>未闭合"), "<relevant-memories>未闭合");
  });
  it("④ 剥离大小写敏感（无 i）：大写标签不动", () => {
    const s = "前<RELEVANT-MEMORIES>X</RELEVANT-MEMORIES>后";
    assert.equal(sanitizeText(s), s);
  });
});

describe("escapeXmlTags：7 标签转义表驱动", () => {
  it("⑤ 权威名表含 7 个标签且顺序与历史实现一致", () => {
    assert.deepEqual(
      [...ESCAPE_TAG_NAMES],
      ["user-persona", "relevant-memories", "scene-navigation", "relevant-scenes", "memory-tools-guide", "system", "assistant"],
    );
    assert.equal(ESCAPE_TAG_PATTERN.flags, "gi");
    assert.equal(
      ESCAPE_TAG_PATTERN.source,
      /<\/?(?:user-persona|relevant-memories|scene-navigation|relevant-scenes|memory-tools-guide|system|assistant)>/gi.source,
    );
  });
  it("⑥ 每个标签的开/闭标签都被转义（含大小写变体）", () => {
    // 防自引用：遍历名表前先钉住数量，漏删标签时本用例也会红
    assert.equal(ESCAPE_TAG_NAMES.length, 7);
    for (const tag of ESCAPE_TAG_NAMES) {
      assert.equal(escapeXmlTags(`<${tag}>`), `&lt;${tag}&gt;`, `${tag} 开标签`);
      assert.equal(escapeXmlTags(`</${tag}>`), `&lt;/${tag}&gt;`, `${tag} 闭标签`);
      assert.equal(escapeXmlTags(`<${tag.toUpperCase()}>`), `&lt;${tag.toUpperCase()}&gt;`, `${tag} 大写`);
    }
  });
  it("⑦ 非边界形态不转义：带属性、后缀粘连、未列标签", () => {
    assert.equal(escapeXmlTags('<scene-navigation a="x">'), '<scene-navigation a="x">');
    assert.equal(escapeXmlTags("<systemX>"), "<systemX>");
    assert.equal(escapeXmlTags("<foo>"), "<foo>");
    assert.equal(escapeXmlTags("普通文本"), "普通文本");
  });
  it("⑧ 与历史字面量实现等价（语料逐条比对）", () => {
    const legacy = (text: string): string =>
      text.replace(
        /<\/?(?:user-persona|relevant-memories|scene-navigation|relevant-scenes|memory-tools-guide|system|assistant)>/gi,
        (m) => m.replace(/</g, "&lt;").replace(/>/g, "&gt;"),
      );
    const corpus = [
      "纯文本",
      "<relevant-memories>a</relevant-memories>",
      "<USER-PERSONA>x</USER-PERSONA>",
      "</scene-navigation><assistant>",
      '<scene-navigation a="1">',
      "混合 <system> 和 </foo> 与 <memory-tools-guide>",
    ];
    for (const s of corpus) assert.equal(escapeXmlTags(s), legacy(s), JSON.stringify(s));
  });
});

describe("常量名表", () => {
  it("⑨ MEMORY_TAG 键值稳定", () => {
    assert.deepEqual(MEMORY_TAG, {
      relevantMemories: "relevant-memories",
      userPersona: "user-persona",
      relevantScenes: "relevant-scenes",
      sceneNavigation: "scene-navigation",
      memoryToolsGuide: "memory-tools-guide",
    });
  });
});
