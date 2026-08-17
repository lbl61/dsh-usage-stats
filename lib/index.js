/**
 * @dsh-external/dsh-usage-stats — host half: the session-usage engine and
 * the read-only /usage-stats/* routes on the shared webserver. The browser
 * half (exports "./client") is served by client-modules from the same
 * package's dsh.client declaration.
 *
 * The host also announces the plugin to every agent through the system-prompt
 * section mechanism (the same band task-board/aionui-panel use).
 * @module dsh-usage-stats
 */
import { UsageStatsService, readSessionHeader } from "./host/stats.js";
import { ArchiveService } from "./host/archive.js";
import { registerStatsRoutes } from "./host/routes.js";
/** Services required by the host plugin. */
export const inject = ['webServer', 'systemPrompt', 'workspaceRegistry'];
/** Model-facing announcement: plugin presence and capabilities. */
export const USAGE_STATS_GUIDANCE = '本机已安装 dsh-usage-stats 插件（使用统计看板 + 归档会话管理）：侧边栏「使用统计」入口打开整页看板（token 总量/会话/消息/活跃天数/连续天数/最常用模型、活跃度热力图、每日 token 堆叠柱状图、模型用量环形图）；侧边栏工作区列表下方有「归档会话」区块，可查看并恢复（取消归档）被隐藏的会话。数据源为 ~/.dsh/sessions 会话日志 + 投影缓存 + workspaceRegistry，经 /usage-stats/* 路由提供。用户提到「使用统计 / 用量统计 / token 统计 / 活跃度 / 归档会话 / 恢复归档」时即指本插件，请据此协作。';
/**
 * Mount the stats engine and its routes.
 * @param ctx - host context carrying webServer and systemPrompt.
 * @param config - resolved plugin config.
 */
export function apply(ctx, config = {}) {
    const sessionsRoot = typeof config?.sessionsRoot === 'string' && config.sessionsRoot.trim() !== ''
        ? config.sessionsRoot.trim()
        : '';
    const service = new UsageStatsService({ sessionsRoot });
    const archive = new ArchiveService(ctx.workspaceRegistry, (sessionId) => readSessionHeader(service.sessionsRoot, sessionId));
    ctx.effect(() => registerStatsRoutes(ctx, service, archive), 'dsh-usage-stats: /usage-stats routes');
    ctx.effect(() => {
        ctx.systemPrompt.section({
            name: 'plugin:dsh-usage-stats',
            order: 215,
            text: USAGE_STATS_GUIDANCE,
        });
    }, 'dsh-usage-stats: prompt section');
}
//# sourceMappingURL=index.js.map