/**
 * 注入边界标签——单一权威名表（架构降熵 B10 / S01 前置票）。
 *
 * 迁移前 `<relevant-memories>` 等标签在生成侧（auto-recall）、剥离侧（sanitizeText）、
 * 转义侧（escapeXmlTags）各自硬编码。本模块收敛**标签名与正则**的来源。
 * 本次仅接入剥离+转义两侧；生成侧（auto-recall）、`index.ts` hook 预检、
 * openclaw-plugin / hermes-plugin 镜像副本仍在各自位置，属后续票（跨包/生成侧）。
 *
 * 行为契约（逐字节不变，测试钉住）：
 * - 剥离：4 个标签、历史顺序、逐标签一次 replace、大小写敏感（无 i）；
 *   不含 `memory-tools-guide`（是否补剥属产品决策，未改）。
 * - 转义：7 个标签（含 `memory-tools-guide` / `system` / `assistant`）、gi、
 *   只匹配"名字后紧跟 `>`"的形态（带属性/后缀粘连不匹配）。
 */

/** 注入边界标签名（唯一权威）。 */
export const MEMORY_TAG = {
  relevantMemories: "relevant-memories",
  userPersona: "user-persona",
  relevantScenes: "relevant-scenes",
  sceneNavigation: "scene-navigation",
  memoryToolsGuide: "memory-tools-guide",
} as const;

/** sanitizeText 剥离的标签顺序（与历史实现一致）。 */
export const STRIP_TAG_ORDER = [
  MEMORY_TAG.relevantMemories,
  MEMORY_TAG.userPersona,
  MEMORY_TAG.relevantScenes,
  MEMORY_TAG.sceneNavigation,
] as const;

/** escapeXmlTags 转义的标签顺序（与历史 alternation 一致）。 */
export const ESCAPE_TAG_NAMES = [
  MEMORY_TAG.userPersona,
  MEMORY_TAG.relevantMemories,
  MEMORY_TAG.sceneNavigation,
  MEMORY_TAG.relevantScenes,
  MEMORY_TAG.memoryToolsGuide,
  "system",
  "assistant",
] as const;

/**
 * 预编译剥离正则。`String.prototype.replace` 对 `g` 正则在每次调用前后都会重置
 * `lastIndex`，模块级复用安全。
 */
export const STRIP_PATTERNS: ReadonlyArray<{ tag: string; re: RegExp }> = STRIP_TAG_ORDER.map((tag) => ({
  tag,
  re: new RegExp(`<${tag}>[\\s\\S]*?<\\/${tag}>`, "g"),
}));

/** 预编译转义正则（与历史字面量 source/flags 逐字节相同）。 */
export const ESCAPE_TAG_PATTERN = new RegExp(`<\\/?(?:${ESCAPE_TAG_NAMES.join("|")})>`, "gi");
