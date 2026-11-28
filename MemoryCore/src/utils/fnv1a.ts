/**
 * FNV-1a 32bit 哈希——单一权威实现（架构降熵 B01）。
 *
 * 迁移前本算法在 5 处逐字重复（golden-5cand / fact-ops / scene-archive /
 * scene-extractor / scene-fact-archive），漏改一处即静默分裂。本模块把核心循环
 * 收敛到 `fnv1a32`，`fnv1aHex` 是既有的 8 位小写 hex 展现形态，两者共用同一循环。
 *
 * 稳定、非加密——仅作确定性短键（delta 判定 / 段去重 / 落位名次）。
 * 对外行为逐字节不变：调用方迁移前后哈希值一致（契约测试钉官方向量）。
 */

/** FNV-1a 32bit，返回无符号 32 位整数（`h >>> 0`）。 */
export function fnv1a32(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** FNV-1a 32bit，返回 8 位小写 hex（旧调用方的展现形态，逐字节兼容）。 */
export function fnv1aHex(s: string): string {
  return fnv1a32(s).toString(16).padStart(8, "0");
}
