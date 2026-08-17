/**
 * Archived-session management: reads the workspace registry's durable archive
 * set, enriches each entry with the session title + token totals from the
 * session projection cache, and restores (unarchives) sessions through the
 * registry's own serialized mutation path.
 *
 * The registry exposes only `archiveSession` publicly; `setState` /
 * `requireState` / `enqueueOperation` are ordinary runtime methods, so the
 * restore mirrors the official archive implementation exactly (durable write
 * via the storage domain, serialized with every other mutation).
 * @module dsh-usage-stats/host/archive
 */
import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';
/** Parse the projection cache, honoring a small mtime cache. */
export class ProjectionCache {
    cached = null;
    path;
    constructor() {
        const home = process.env.DSH_HOME || join(homedir(), '.dsh');
        this.path = join(home, 'storages', 'session_projcache.json');
    }
    load() {
        try {
            const stat = statSync(this.path);
            if (this.cached !== null && this.cached.mtimeMs === stat.mtimeMs && this.cached.size === stat.size) {
                return this.cached.data;
            }
            const data = JSON.parse(readFileSync(this.path, 'utf8'));
            this.cached = { mtimeMs: stat.mtimeMs, size: stat.size, data };
            return data;
        }
        catch {
            return {};
        }
    }
    /** Enriched metadata for one session, or undefined when the cache lacks it. */
    lookup(sessionId) {
        const record = this.load().tables?.sessions?.[sessionId];
        if (record === undefined)
            return undefined;
        const out = {};
        const title = record.rows?.title?.val;
        if (typeof title === 'string' && title !== '')
            out.title = title;
        const totals = record.rows?.tokenUsage?.val?.totals;
        if (typeof totals === 'object' && totals !== null) {
            const tokens = (typeof totals.uncachedInputTokens === 'number' ? totals.uncachedInputTokens : 0) +
                (typeof totals.outputTokens === 'number' ? totals.outputTokens : 0) +
                (typeof totals.cacheReadTokens === 'number' ? totals.cacheReadTokens : 0);
            out.tokens = tokens;
        }
        return out;
    }
    identity(sessionId) {
        return this.load().tables?.sessions?.[sessionId]?.identity ?? {};
    }
}
/** The archived-session service. */
export class ArchiveService {
    registry;
    headerOf;
    proj = new ProjectionCache();
    constructor(registry, headerOf) {
        this.registry = registry;
        this.headerOf = headerOf;
    }
    /** All archived session ids in archive order. */
    listIds() {
        try {
            return [...this.registry.archivedSessionIds];
        }
        catch {
            return [];
        }
    }
    /** Enriched rows for the sidebar section. */
    list() {
        const ids = this.listIds();
        return ids.map((id) => {
            const proj = this.proj.lookup(id);
            const identity = this.proj.identity(id);
            const header = this.headerOf(id);
            return {
                id,
                title: proj?.title ?? header?.cwd?.split(/[\\/]/).pop() ?? '(无标题)',
                createdAt: identity.createdAt ?? header?.createdAt ?? 0,
                cwd: identity.cwd ?? header?.cwd,
                tokens: proj?.tokens ?? 0,
                messages: 0,
            };
        });
    }
    /**
     * Remove one id from the archive set through the registry's serialized
     * mutation path (the exact mirror of the official `archiveSession`).
     * @param sessionId - the archived session to restore.
     */
    async restore(sessionId) {
        const current = this.listIds();
        if (!current.includes(sessionId))
            return;
        await this.registry.enqueueOperation(async () => {
            const state = this.registry.requireState();
            await this.registry.setState({
                ...state,
                archivedSessionIds: state.archivedSessionIds.filter((id) => id !== sessionId),
            });
        });
    }
}
//# sourceMappingURL=archive.js.map