/**
 * 行序二字 gram Jaccard 相似度——单一权威实现（架构降熵 B04）。
 *
 * 迁移前 `fact-ops.ts:bareSimilarity`（私有）与 `scene-supersede.ts:textSimilarity`（导出）
 * 算法逐字重复，且后者注释自称「与 scene-supersede 同口径」。本模块收敛核心算法，
 * 两处调用方改为 import；`scene-supersede.ts` 以 re-export 保持其公开 API 不变，
 * `fact-ops.ts` 保留 `bareSimilarity` 别名以最小改动其调用点。
 */
export function textSimilarity(a: string, b: string): number {
  const x = a.replace(/\s+/g, "");
  const y = b.replace(/\s+/g, "");
  if (x === y) return 1;
  if (x.length < 2 || y.length < 2) return 0;
  const grams = (s: string): Set<string> => {
    const m = new Set<string>();
    for (let i = 0; i < s.length - 1; i++) m.add(s.slice(i, i + 2));
    return m;
  };
  const gx = grams(x);
  const gy = grams(y);
  let inter = 0;
  for (const g of gx) if (gy.has(g)) inter++;
  return inter / (gx.size + gy.size - inter);
}

/** `fact-ops.ts` 历史私有函数名，保留为别名以免改动其调用点。 */
export const bareSimilarity = textSimilarity;
