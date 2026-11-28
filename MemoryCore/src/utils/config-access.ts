/**
 * 配置取值器——单一权威实现（架构降熵 B05）。
 *
 * 迁移前 `src/config.ts`（plugin 配置面）与 `src/gateway/config.ts`（gateway 配置面）
 * 各自私有重复 4 个取值器，且 gateway 已 `import { parseConfig } from "../config.js"`
 * 把 memory 配置解析委托给 core——两处同源。本模块收敛这 4 个纯函数，
 * 两文件以 import 别名保持原有调用点不变。
 */
/** 取子对象（纯对象、非数组），否则空对象。 */
export function obj(c: Record<string, unknown>, key: string): Record<string, unknown> {
  const v = c[key];
  return v && typeof v === "object" && !Array.isArray(v) ? v as Record<string, unknown> : {};
}

/** 取非空字符串（trim 后），否则 undefined。 */
export function str(src: Record<string, unknown>, key: string): string | undefined {
  const v = src[key];
  return typeof v === "string" && v.trim() ? v.trim() : undefined;
}

/** 取有限 number（含 0），否则 undefined。 */
export function num(src: Record<string, unknown>, key: string): number | undefined {
  const v = src[key];
  return typeof v === "number" && Number.isFinite(v) ? v : undefined;
}

/** 取 boolean，否则 undefined。 */
export function bool(src: Record<string, unknown>, key: string): boolean | undefined {
  const v = src[key];
  return typeof v === "boolean" ? v : undefined;
}
