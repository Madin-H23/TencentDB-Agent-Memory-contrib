/**
 * Zod 校验错误格式化——两组语义的单一权威实现（架构降熵 B07）。
 *
 * 逐字重复扫描命中 4 处 `formatZodErr`，但实为**两组不同语义**：
 * - 组A（knowledge-handlers / skill-handlers）：空 path 前缀为空串。
 * - 组B（memory-generation-log-handlers / memory-prompt-handlers）：空 path 前缀为 "request"。
 * 禁止盲合——本模块导出两个具名函数，各保持原行为逐字不变。
 */
import type { ZodError } from "zod";

/** 组A：空 path → 空前缀（`: message`）。 */
export function formatZodErr(err: ZodError): string {
  return err.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
}

/** 组B：空 path → "request" 前缀（`request: message`）。 */
export function formatZodErrWithRequestFallback(error: ZodError): string {
  return error.issues.map((issue) => `${issue.path.join(".") || "request"}: ${issue.message}`).join("; ");
}
