/**
 * opik 遥测格式化三函数——单一权威实现（架构降熵 B09）。
 *
 * 迁移前在 `offload/opik-tracer.ts` 与 `offload_server/opik-tracer.ts` 两处逐字重复
 * （同属 MemoryCore 包）。两 tracer 的配置源/加载方式不同，但这三个纯格式化函数语义相同。
 */
export function extractLayerTag(stage: string): string {
  const match = stage.match(/^(L\d+(?:\.\d+)?)/i);
  if (!match) return "Lx-unknown";
  return match[1].toUpperCase();
}

export function durationBucketTag(ms: number): string {
  if (typeof ms !== "number" || ms < 0) return "duration:unknown";
  if (ms < 1000) return "duration:<1s";
  if (ms < 5000) return "duration:1-5s";
  if (ms < 15000) return "duration:5-15s";
  if (ms < 30000) return "duration:15-30s";
  return "duration:>30s";
}

export function formatDuration(ms: number): string {
  if (typeof ms !== "number" || ms < 0) return "?";
  if (ms < 1000) return `${Math.round(ms)}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
}
