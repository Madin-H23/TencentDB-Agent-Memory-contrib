// opik 遥测格式化三函数单一权威实现契约测试（架构降熵 B09）。
import { describe, it } from "vitest";
import assert from "node:assert/strict";
import { extractLayerTag, durationBucketTag, formatDuration } from "./opik-format.js";

describe("extractLayerTag：阶段名 → 层标签", () => {
  it("① L1/L2/L3.x 前缀提取并大写", () => {
    assert.equal(extractLayerTag("L1-extract"), "L1");
    assert.equal(extractLayerTag("l2"), "L2");
    assert.equal(extractLayerTag("L3.5-after"), "L3.5");
    assert.equal(extractLayerTag("L23x"), "L23", "多位数字也吃");
  });
  it("② 无层前缀 → Lx-unknown", () => {
    assert.equal(extractLayerTag(""), "Lx-unknown");
    assert.equal(extractLayerTag("stage"), "Lx-unknown");
  });
});

describe("durationBucketTag：耗时分桶", () => {
  it("① 边界：<1s / 1-5 / 5-15 / 15-30 / >30", () => {
    assert.equal(durationBucketTag(0), "duration:<1s");
    assert.equal(durationBucketTag(999), "duration:<1s");
    assert.equal(durationBucketTag(1000), "duration:1-5s");
    assert.equal(durationBucketTag(4999), "duration:1-5s");
    assert.equal(durationBucketTag(5000), "duration:5-15s");
    assert.equal(durationBucketTag(14999), "duration:5-15s");
    assert.equal(durationBucketTag(15000), "duration:15-30s");
    assert.equal(durationBucketTag(29999), "duration:15-30s");
    assert.equal(durationBucketTag(30000), "duration:>30s");
  });
  it("② 负数/非 number → duration:unknown；NaN 按原实现落入 >30s（保持既有行为）", () => {
    assert.equal(durationBucketTag(-1), "duration:unknown");
    assert.equal(durationBucketTag("100" as never), "duration:unknown");
    // 原实现无 NaN 特判：typeof NaN==="number" 且所有 < 比较为 false → 落到 >30s。
    // 归一保持逐字节等价，不改该历史行为（若要改属单独缺陷票）。
    assert.equal(durationBucketTag(NaN), "duration:>30s");
  });
});

describe("formatDuration：耗时展示", () => {
  it("① <1s 用 ms 四舍五入；≥1s 用秒两位小数", () => {
    assert.equal(formatDuration(0), "0ms");
    assert.equal(formatDuration(999.6), "1000ms", "Math.round(999.6)=1000");
    assert.equal(formatDuration(1000), "1.00s");
    assert.equal(formatDuration(1500), "1.50s");
    assert.equal(formatDuration(12345), "12.35s");
  });
  it("② 负数/非 number → '?'；NaN 按原实现产出 'NaNs'（保持既有行为）", () => {
    assert.equal(formatDuration(-5), "?");
    assert.equal(formatDuration(undefined as never), "?");
    // 原实现无 NaN 特判：(NaN/1000).toFixed(2) === "NaN" → "NaNs"。归一保持等价。
    assert.equal(formatDuration(NaN), "NaNs");
  });
});
