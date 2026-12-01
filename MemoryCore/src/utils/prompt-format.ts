/**
 * 提示词序列化两函数——单一权威实现（架构降熵 B09）。
 *
 * 迁移前在 `offload_server/prompts/l1-prompt.ts` 与 `offload/local-llm/prompts/l1-prompt.ts`
 * 两处逐字重复（同属 MemoryCore 包）。仅归一这两个纯函数；两份 prompt 文件的语义差异
 * （时区措辞、空上下文回退）保持不动。
 */
export function stringifyValue(value: unknown): string {
  if (value == null) return "";
  if (typeof value === "string") return value;
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

export function truncateText(s: string, maxLen: number): string {
  if (s.length <= maxLen) return s;
  return s.slice(0, maxLen) + "...";
}
