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
import type { Context } from 'cordis';
import { type WorkspaceRegistrySeam } from './host/archive.ts';
/** Structural systemPrompt seam (avoids a dependency on the core package). */
interface SystemPromptService {
    section(options: {
        name: string;
        order: number;
        text: string;
    }): unknown;
}
/** Structural webServer seam (the dsh-host-webserver service face). */
interface WebServerService {
    register(options: {
        kind: 'prefix' | 'exact';
        path: string;
        handler: (req: import('node:http').IncomingMessage, res: import('node:http').ServerResponse) => void | Promise<void>;
    }): () => void;
}
type AppContext = Context & {
    webServer: WebServerService;
    systemPrompt: SystemPromptService;
    workspaceRegistry: WorkspaceRegistrySeam;
};
/** Services required by the host plugin. */
export declare const inject: string[];
/** Plugin configuration. */
export interface Config {
    /** Override the sessions store root (default: $DSH_HOME/sessions). */
    sessionsRoot?: string;
}
/** Model-facing announcement: plugin presence and capabilities. */
export declare const USAGE_STATS_GUIDANCE = "\u672C\u673A\u5DF2\u5B89\u88C5 dsh-usage-stats \u63D2\u4EF6\uFF08\u4F7F\u7528\u7EDF\u8BA1\u770B\u677F + \u5F52\u6863\u4F1A\u8BDD\u7BA1\u7406\uFF09\uFF1A\u4FA7\u8FB9\u680F\u300C\u4F7F\u7528\u7EDF\u8BA1\u300D\u5165\u53E3\u6253\u5F00\u6574\u9875\u770B\u677F\uFF08token \u603B\u91CF/\u4F1A\u8BDD/\u6D88\u606F/\u6D3B\u8DC3\u5929\u6570/\u8FDE\u7EED\u5929\u6570/\u6700\u5E38\u7528\u6A21\u578B\u3001\u6D3B\u8DC3\u5EA6\u70ED\u529B\u56FE\u3001\u6BCF\u65E5 token \u5806\u53E0\u67F1\u72B6\u56FE\u3001\u6A21\u578B\u7528\u91CF\u73AF\u5F62\u56FE\uFF09\uFF1B\u4FA7\u8FB9\u680F\u5DE5\u4F5C\u533A\u5217\u8868\u4E0B\u65B9\u6709\u300C\u5F52\u6863\u4F1A\u8BDD\u300D\u533A\u5757\uFF0C\u53EF\u67E5\u770B\u5E76\u6062\u590D\uFF08\u53D6\u6D88\u5F52\u6863\uFF09\u88AB\u9690\u85CF\u7684\u4F1A\u8BDD\u3002\u6570\u636E\u6E90\u4E3A ~/.dsh/sessions \u4F1A\u8BDD\u65E5\u5FD7 + \u6295\u5F71\u7F13\u5B58 + workspaceRegistry\uFF0C\u7ECF /usage-stats/* \u8DEF\u7531\u63D0\u4F9B\u3002\u7528\u6237\u63D0\u5230\u300C\u4F7F\u7528\u7EDF\u8BA1 / \u7528\u91CF\u7EDF\u8BA1 / token \u7EDF\u8BA1 / \u6D3B\u8DC3\u5EA6 / \u5F52\u6863\u4F1A\u8BDD / \u6062\u590D\u5F52\u6863\u300D\u65F6\u5373\u6307\u672C\u63D2\u4EF6\uFF0C\u8BF7\u636E\u6B64\u534F\u4F5C\u3002";
/**
 * Mount the stats engine and its routes.
 * @param ctx - host context carrying webServer and systemPrompt.
 * @param config - resolved plugin config.
 */
export declare function apply(ctx: AppContext, config?: Config): void;
export {};
