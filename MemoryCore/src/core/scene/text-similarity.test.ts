// 二字 gram Jaccard 相似度单一权威实现契约测试（架构降熵 B04）。
import { describe, it } from "vitest";
import assert from "node:assert/strict";
import { textSimilarity as fromUtil, bareSimilarity as fromAlias } from "./text-similarity.js";
import { textSimilarity as fromSupersede } from "./scene-supersede.js";
import { pairCandidatesBySimilarity } from "./fact-ops.js";

describe("textSimilarity：二字 gram Jaccard", () => {
  it("① 自相似=1、无关≈0、空串=1", () => {
    const t = "S0 第 412 轮巡检投递";
    assert.equal(fromUtil(t, t), 1);
    assert.equal(fromUtil("", ""), 1);
    assert.ok(fromUtil(t, "晚饭吃了红烧牛肉面") < 0.1);
  });
  it("② 空白归一 + 短串退化：任一方 <2 字符时非全等=0", () => {
    assert.equal(fromUtil("a b", "ab"), 1, "空白须被归一");
    assert.equal(fromUtil("a", "b"), 0);
    assert.equal(fromUtil("a", "a"), 1);
    // 精确值钉住「二字 gram」——若 gram 步长被改成 3，此值会从 1/3 变 0
    assert.ok(Math.abs(fromUtil("abcde", "abxde") - 1 / 3) < 1e-9, "二字 gram Jaccard 精确值");
  });
  it("③ 双路径导出同一函数对象（re-export 保公开 API）", () => {
    assert.strictEqual(fromUtil, fromAlias, "bareSimilarity 是 textSimilarity 的别名");
    assert.strictEqual(fromUtil, fromSupersede, "scene-supersede 的导出须与权威实现同一对象");
  });
  it("④ 迁移后调用方行为：pairCandidatesBySimilarity 仍按相似度排序", () => {
    const pairs = pairCandidatesBySimilarity(
      [{ text: "alpha beta gamma" }],
      [{ text: "alpha beta gamma" }, { text: "completely unrelated" }],
      0.1,
    );
    assert.equal(pairs.length, 1);
    assert.ok(pairs[0]!.similarity > 0.9, "最相似候选应被选中");
  });
});
