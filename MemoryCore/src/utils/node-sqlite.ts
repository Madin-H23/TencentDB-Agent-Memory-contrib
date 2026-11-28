/**
 * Node 内置 sqlite 加载器——单一权威实现（架构降熵 B06）。
 *
 * 迁移前在 `core/store/sqlite/memory-store.ts` 与 `metadata/store/sqlite-adapter.ts`
 * 逐字重复。`node:sqlite` 是内置模块，`createRequire` 的 base 路径不影响加载
 * （已在 Node v24.19.0 实测从 utils 路径可加载 DatabaseSync）。
 */
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

export function requireNodeSqlite(): typeof import("node:sqlite") {
  return require("node:sqlite") as typeof import("node:sqlite");
}
