/**
 * /usage-stats/* HTTP routes on the shared webserver: one read-only JSON
 * endpoint the dashboard fetches. Loopback-only, same judgment as the
 * sibling panel plugins (a LAN-exposed dsh web must not serve local session
 * usage data to unpaired devices).
 * @module dsh-usage-stats/host/routes
 */
import type { IncomingMessage, ServerResponse } from 'node:http';
import { UsageStatsService } from './stats.ts';
import { ArchiveService } from './archive.ts';
/** Structural webServer seam (the dsh-host-webserver service face). */
interface WebServerService {
    register(options: {
        kind: 'prefix' | 'exact';
        path: string;
        handler: (req: IncomingMessage, res: ServerResponse) => void | Promise<void>;
    }): () => void;
}
type AppContext = {
    webServer: WebServerService;
    logger?: {
        warn?(message: string): void;
        info?(message: string): void;
        error?(message: string): void;
    };
};
/**
 * Register the routes. The handler runs synchronously inside the webserver
 * call (the engine is CPU-bound and fast: per-file caches make repeat
 * queries near-instant).
 * @param ctx - host context with webServer.
 * @param service - the stats service.
 * @param archive - the archived-session service.
 * @returns the route disposers.
 */
export declare function registerStatsRoutes(ctx: AppContext, service: UsageStatsService, archive: ArchiveService): () => void;
export {};
