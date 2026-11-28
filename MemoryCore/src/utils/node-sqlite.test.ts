// requireNodeSqlite 单一权威实现契约测试（架构降熵 B06）。
import { describe, it } from "vitest";
import assert from "node:assert/strict";
import { requireNodeSqlite } from "./node-sqlite.js";

describe("requireNodeSqlite：加载 Node 内置 sqlite", () => {
  it("① 返回 node:sqlite 模块对象（含 DatabaseSync）", () => {
    const m = requireNodeSqlite();
    assert.ok(m, "模块对象非空");
    assert.equal(typeof m.DatabaseSync, "function");
  });
  it("② 同一模块实例（require 缓存）", () => {
    assert.strictEqual(requireNodeSqlite(), requireNodeSqlite());
  });
});
