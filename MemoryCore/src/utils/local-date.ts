/**
 * 本地时区日期格式化 `YYYY-MM-DD`——单一权威实现（架构降熵 B03）。
 *
 * 迁移前在 l0-recorder / l1-writer / gateway/v2-router 三处逐字重复；
 * 与 `offload/time-utils.ts:toChinaISO`（全 ISO 带时间、UTC+8）语义不同，不合并。
 */
export function formatLocalDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
