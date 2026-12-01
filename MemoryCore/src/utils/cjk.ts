/**
 * CJK 码点计数——单一权威实现（架构降熵 B09）。
 *
 * 迁移前在 `offload/l3-token-helpers.ts`、`offload-client/token-estimator.ts`、
 * `offload_server/compact/helpers.ts` 三处逐字重复（同属 MemoryCore 包，非跨包）。
 * 统计 U+4E00–9FFF、U+3400–4DBF、U+F900–FAFF 三段；for-of 按码点迭代。
 */
export function countCjkChars(text: string): number {
  let n = 0;
  for (const ch of text) {
    const c = ch.codePointAt(0)!;
    if (
      (c >= 0x4e00 && c <= 0x9fff) ||
      (c >= 0x3400 && c <= 0x4dbf) ||
      (c >= 0xf900 && c <= 0xfaff)
    ) {
      n++;
    }
  }
  return n;
}
