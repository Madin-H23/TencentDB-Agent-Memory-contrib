// FNV-1a 32bit 权威实现契约测试（架构降熵 B01）。
// 外部标准向量以十六进制为准（避免十进制抄写错误）；含 CJK/$&/控制字符/长串/边界。
import { describe, it } from "vitest";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fnv1a32, fnv1aHex } from "./fnv1a.js";

/** FNV-1a 32bit 官方发布向量（hex）——独立于本仓实现，防算法被悄悄改动。 */
const PUBLISHED: ReadonlyArray<readonly [string, string]> = [
  ["", "811c9dc5"],
  ["a", "e40c292c"],
  ["foobar", "bf9cf968"],
  ["hello", "4f9f2cab"],
];

describe("fnv1a32 / fnv1aHex：权威 FNV-1a 32bit", () => {
  it("① 官方发布向量逐字节命中（hex）", () => {
    for (const [input, wantHex] of PUBLISHED) {
      assert.equal(fnv1aHex(input), wantHex, `hex(${JSON.stringify(input)})`);
    }
  });

  it("② 十进制形态与 hex 形态自洽：fnv1a32 = 解析 fnv1aHex", () => {
    for (const [input, wantHex] of PUBLISHED) {
      assert.equal(fnv1a32(input), parseInt(wantHex, 16));
    }
  });

  it("③ CJK / $& 替换模式串 / 控制字符：确定性且不展开 $&", () => {
    const cases = ["测试场景$&B", "$\u0026$\u0060$\u0027", "\u0000\u001f", "m_A\u0000m_B"];
    for (const s of cases) {
      const hex = fnv1aHex(s);
      assert.match(hex, /^[0-9a-f]{8}$/);
      // 两种导出形态对任意输入自洽（非恒真自比对——hex 来自被测函数、number 独立解析比对）
      assert.equal(fnv1a32(s), parseInt(hex, 16), "hex 与 number 形态自洽");
    }
    // 与 Node 独立重算比对（独立算法实现，非调用被测函数）
    const ref = (s: string): number => {
      let h = 0x811c9dc5;
      for (let i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 0x01000193);
      }
      return h >>> 0;
    };
    for (const s of cases) assert.equal(fnv1a32(s), ref(s), JSON.stringify(s));
  });

  it("④ 边界：超长串稳定 8 位 hex、非隐式 32 位截断", () => {
    const long = "x".repeat(1000);
    assert.equal(fnv1aHex(long), "07d18165");
    assert.equal(fnv1a32(long).toString(16).padStart(8, "0"), fnv1aHex(long));
  });

  it("⑤ 防回归：FNV 魔数 0x811c9dc5 仅出现在权威模块（机器可执行约束）", () => {
    const SRC = new URL(".", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
    const root = join(SRC, ".."); // src/
    const hits: string[] = [];
    const walk = (dir: string): void => {
      for (const name of readdirSync(dir)) {
        const p = join(dir, name);
        if (statSync(p).isDirectory()) { walk(p); continue; }
        if (!p.endsWith(".ts") || p.endsWith(".test.ts")) continue;
        if (readFileSync(p, "utf8").includes("0x811c9dc5")) hits.push(p.replace(/\\/g, "/"));
      }
    };
    walk(root);
    assert.deepEqual(
      hits.map((p) => p.slice(p.lastIndexOf("/src/") + 1)).sort(),
      ["src/utils/fnv1a.ts"],
      "FNV 核心算法只允许有一处权威实现",
    );
  });
});
