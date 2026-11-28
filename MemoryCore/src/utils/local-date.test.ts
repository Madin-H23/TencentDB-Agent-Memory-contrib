// formatLocalDate 单一权威实现契约测试（架构降熵 B03）。
import { describe, it } from "vitest";
import assert from "node:assert/strict";
import { formatLocalDate } from "./local-date.js";

describe("formatLocalDate：本地时区 YYYY-MM-DD", () => {
  it("① 普通日期补零", () => {
    assert.equal(formatLocalDate(new Date(2026, 0, 5)), "2026-01-05");
    assert.equal(formatLocalDate(new Date(2026, 10, 28)), "2026-11-28");
  });
  it("② 跨月/跨年/闰年边界", () => {
    assert.equal(formatLocalDate(new Date(2026, 0, 0)), "2025-12-31"); // 1月0日=上年末
    assert.equal(formatLocalDate(new Date(2024, 1, 29)), "2024-02-29"); // 闰年
  });
  it("③ 与旧实现同口径（getFullYear/getMonth+1/getDate + padStart2）", () => {
    const old = (d: Date): string => {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      return `${y}-${m}-${day}`;
    };
    for (const d of [new Date(), new Date(2000, 5, 1), new Date(1999, 11, 31)]) {
      assert.equal(formatLocalDate(d), old(d));
    }
  });
});
