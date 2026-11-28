// MetadataError 单一权威实现契约测试（架构降熵 B02）。
// 断环抽取后须保证：类体行为不变、双路径导出同一对象、运行时无环。
import { describe, it } from "vitest";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, sep } from "node:path";
import { MetadataError as FromErrors } from "./errors.js";
import { MetadataError as FromService } from "./metadata-service.js";

const dir = new URL(".", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const norm = (p: string) => p.split(sep).join("/");

describe("MetadataError：抽取后契约不变", () => {
  it("① 类体行为：code/message/detail/name 保真", () => {
    const detail = { conflict_groups: [1, 2] };
    const err = new FromErrors("AGENTS_OVERLAP", "重叠", detail);
    assert.ok(err instanceof Error);
    assert.equal(err.name, "MetadataError");
    assert.equal(err.code, "AGENTS_OVERLAP");
    assert.equal(err.message, "重叠");
    assert.deepEqual(err.detail, detail);
  });

  it("② detail 缺省为 undefined（构造签名不变）", () => {
    const err = new FromErrors("internal_error", "oops");
    assert.equal(err.detail, undefined);
    assert.equal(err.code, "internal_error");
  });

  it("③ 双路径导出同一 class 对象（re-export 不改 instanceof）", () => {
    assert.strictEqual(FromErrors, FromService, "errors.ts 与 metadata-service.ts 必须导出同一对象");
    const err = new FromService("x", "y");
    assert.ok(err instanceof FromErrors);
    assert.ok(err instanceof FromService);
  });

  it("④ 防回归：metadata/service 内无运行时环——内部 service 不再从 metadata-service 反引 MetadataError", () => {
    const internal = ["config-param-service.ts", "resolve-user-id.ts", "user-session-default-service.ts"];
    for (const f of internal) {
      const src = readFileSync(join(dir, f), "utf8");
      // 允许从 errors.js 引，禁止再值引 metadata-service.js 的 MetadataError
      const bad = /(?:import\s*\{[^}]*MetadataError[^}]*\}\s*from\s*["']\.\/metadata-service\.js["'])/.test(src);
      assert.equal(bad, false, `${f} 不得再从 metadata-service.js 引 MetadataError`);
    }
    // errors.ts 必须零 import（纯定义，避免新环）
    const errorsSrc = readFileSync(join(dir, "errors.ts"), "utf8");
    assert.equal(/^\s*import\s/m.test(errorsSrc), false, "errors.ts 不得有任何 import");
  });

  it("⑤ 防回归：全 src 运行时 SCC 为 0（断掉 D01）", () => {
    // 复用与治理扫描器同口径：只算相对 .js 运行时 import，排除 import type / .test.ts
    const rootDir = norm(join(dir, "..", "..")); // src/
    const nodes = new Map<string, Set<string>>();
    const walk = (d: string): void => {
      for (const name of readdirSync(d)) {
        const p = join(d, name);
        if (statSync(p).isDirectory()) { walk(p); continue; }
        if (!p.endsWith(".ts") || p.endsWith(".test.ts") || p.endsWith(".d.ts")) continue;
        const rel = norm(p).replace(norm(rootDir) + "/", "").replace(/\.ts$/, "");
        // 剥注释：文档注释里的 `import ... from "../x.js"` 文字不是真 import，
        // 集成多批后曾被此类文字误判为运行时环（假阳性）。
        const src = readFileSync(p, "utf8")
          .replace(/\/\*[\s\S]*?\*\//g, "")
          .replace(/\/\/[^\n]*/g, "");
        const deps = new Set<string>();
        for (const m of src.matchAll(/(import\s+[^;]*?from\s*|import\s*\()["'](\.[^"']+)["']/g)) {
          if (/^\s*import\s+type\b/.test(m[0])) continue;
          const t = m[2];
          if (!t.endsWith(".js") && !t.endsWith(".ts")) continue;
          const base = t.replace(/\.js$/, "");
          deps.add(norm(join(d, base)).replace(norm(rootDir) + "/", ""));
        }
        nodes.set(rel, deps);
      }
    };
    walk(rootDir);
    let idx = 0; const stack: string[] = [], on = new Set<string>(), ix = new Map(), lo = new Map(); let cycles = 0;
    const strong = (v: string): void => {
      ix.set(v, idx); lo.set(v, idx); idx++; stack.push(v); on.add(v);
      for (const w of nodes.get(v) ?? []) {
        if (!nodes.has(w)) continue;
        if (!ix.has(w)) { strong(w); lo.set(v, Math.min(lo.get(v)!, lo.get(w)!)); }
        else if (on.has(w)) lo.set(v, Math.min(lo.get(v)!, ix.get(w)!));
      }
      if (lo.get(v) === ix.get(v)) { let w, n = 0; do { w = stack.pop()!; on.delete(w); n++; } while (w !== v); if (n > 1) cycles++; }
    };
    for (const v of nodes.keys()) if (!ix.has(v)) strong(v);
    assert.equal(cycles, 0, `运行时循环依赖应为 0，实测 ${cycles}`);
  });
});
