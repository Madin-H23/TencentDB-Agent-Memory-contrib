/**
 * URI 解码，失败原样返回——单一权威实现（架构降熵 B03）。
 *
 * 迁移前在 profile-scope / state/timer-member 两处逐字重复。
 */
export function safeDecodeURIComponent(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}
