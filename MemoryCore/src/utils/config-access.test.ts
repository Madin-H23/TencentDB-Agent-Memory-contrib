// 配置取值器单一权威实现契约测试（架构降熵 B05）。
import { describe, it } from "vitest";
import assert from "node:assert/strict";
import { obj, str, num, bool } from "./config-access.js";

describe("配置取值器：obj/str/num/bool", () => {
  it("① obj：仅纯对象（非数组）通过，否则空对象", () => {
    assert.deepEqual(obj({ a: { x: 1 } }, "a"), { x: 1 });
    assert.deepEqual(obj({ a: [1, 2] }, "a"), {});
    assert.deepEqual(obj({ a: "s" }, "a"), {});
    assert.deepEqual(obj({}, "missing"), {});
  });
  it("② str：仅非空字符串 trim 后返回，否则 undefined", () => {
    assert.equal(str({ a: "  hi  " }, "a"), "hi");
    assert.equal(str({ a: "   " }, "a"), undefined);
    assert.equal(str({ a: 1 }, "a"), undefined);
    assert.equal(str({}, "a"), undefined);
  });
  it("③ num：仅有限 number，NaN/Infinity/字符串拒绝", () => {
    assert.equal(num({ a: 42 }, "a"), 42);
    assert.equal(num({ a: NaN }, "a"), undefined);
    assert.equal(num({ a: Infinity }, "a"), undefined);
    assert.equal(num({ a: "42" }, "a"), undefined);
  });
  it("④ bool：仅 boolean", () => {
    assert.equal(bool({ a: true }, "a"), true);
    assert.equal(bool({ a: false }, "a"), false);
    assert.equal(bool({ a: "true" }, "a"), undefined);
    assert.equal(bool({ a: 1 }, "a"), undefined);
  });
  it("⑤ 逐字等价边界：obj 对数组/字符串/数字一律空对象（与原实现一致）", () => {
    assert.deepEqual(obj({ a: 5 }, "a"), {});
    assert.deepEqual(obj({ a: null }, "a"), {});
    assert.equal(str({ a: "0" }, "a"), "0", "非空字符串含 '0' 须返回（非假值误判）");
    assert.equal(num({ a: 0 }, "a"), 0, "0 是合法有限数");
  });
});
