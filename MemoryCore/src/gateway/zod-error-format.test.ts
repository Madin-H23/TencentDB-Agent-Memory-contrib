// formatZodErr 两组语义各自的单一权威实现契约测试（架构降熵 B07）。
// 关键：两组语义不同（空 path 前缀不同），必须分别保留，禁止盲合。
import { describe, it } from "vitest";
import assert from "node:assert/strict";
import { ZodError, z } from "zod";
import { formatZodErr, formatZodErrWithRequestFallback } from "./zod-error-format.js";

const err = (): ZodError => {
  const r = z.object({ a: z.string() }).safeParse({ a: 1 });
  if (r.success) throw new Error("expected parse failure");
  return r.error;
};

describe("formatZodErr：组A（knowledge/skill）空 path→空前缀", () => {
  it("① 有 path：'path: message' 分号拼接", () => {
    assert.match(formatZodErr(err()), /^a: /);
    assert.ok(!formatZodErr(err()).startsWith("request"));
  });
  it("② 空 path：前缀为空串（': message'），非 'request'", () => {
    const e = new ZodError([{ code: "custom", path: [], message: "顶层错误" }]);
    assert.equal(formatZodErr(e), ": 顶层错误");
  });
});

describe("formatZodErrWithRequestFallback：组B（memory-gen/prompt）空 path→request", () => {
  it("③ 有 path：与组A同输出", () => {
    assert.match(formatZodErrWithRequestFallback(err()), /^a: /);
  });
  it("④ 空 path：前缀为 'request'", () => {
    const e = new ZodError([{ code: "custom", path: [], message: "顶层错误" }]);
    assert.equal(formatZodErrWithRequestFallback(e), "request: 顶层错误");
  });
  it("⑤ 多 issue 分号拼接", () => {
    const e = new ZodError([
      { code: "custom", path: ["x"], message: "M1" },
      { code: "custom", path: ["y"], message: "M2" },
    ]);
    assert.equal(formatZodErr(e), "x: M1; y: M2");
    assert.equal(formatZodErrWithRequestFallback(e), "x: M1; y: M2");
  });
});
