/**
 * L1 原生混合检索能力探测——单一权威实现（架构降熵 B06）。
 *
 * 迁移前在 `l1-candidate-recall.ts` 与 `memory-search.ts` 逐字重复（同 core/tools 层）。
 */
import type { IMemoryStore } from "../store/types.js";

export function hasNativeL1Hybrid(store: IMemoryStore): boolean {
  return (
    typeof store.getCapabilities === "function" &&
    !!store.getCapabilities().nativeHybridSearch &&
    typeof store.searchL1Hybrid === "function"
  );
}
