/**
 * MetadataError —— 业务校验错误，带可映射到 HTTP 状态的 code。
 *
 * 架构降熵 B02：从 `metadata-service.ts` 抽出，打断运行时循环依赖
 *   metadata-service → user-session-default-service / resolve-user-id / config-param-service
 *                    → MetadataError（原定义于 metadata-service）
 * 本模块零 import（纯定义），故不引入新环。`metadata-service.ts` 以 re-export
 * 保持对外导入契约不变：gateway/router 仍从 `metadata-service.js` 引该类。
 */
export class MetadataError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    /**
     * 可选:结构化 detail,会带进 envelope response 供前端渲染
     * (如 AGENTS_OVERLAP 的 conflict_groups 列表, DEFAULT_GROUP_IMMUTABLE_FIELDS 的 rejected_fields)。
     */
    public readonly detail?: Record<string, unknown>,
  ) {
    super(message);
    this.name = "MetadataError";
  }
}
