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
/** One archived session row served to the client. */
export interface ArchivedSession {
    id: string;
    title: string;
    createdAt: number;
    cwd?: string;
    tokens: number;
    messages: number;
}
/** Structural workspace-registry seam (only the runtime methods we call). */
export interface WorkspaceRegistrySeam {
    readonly archivedSessionIds: string[];
    requireState(): {
        archivedSessionIds: string[];
        [key: string]: unknown;
    };
    setState(state: unknown): Promise<void>;
    enqueueOperation<T>(operation: () => Promise<T>): Promise<T>;
}
/** Parse the projection cache, honoring a small mtime cache. */
export declare class ProjectionCache {
    private cached;
    private readonly path;
    constructor();
    private load;
    /** Enriched metadata for one session, or undefined when the cache lacks it. */
    lookup(sessionId: string): {
        title?: string;
        tokens?: number;
    } | undefined;
    identity(sessionId: string): {
        createdAt?: number;
        cwd?: string;
    };
}
/** Session log header (first JSONL line of a session artifact). */
export interface SessionHeader {
    id: string;
    createdAt: number;
    cwd?: string;
}
/** The archived-session service. */
export declare class ArchiveService {
    private readonly registry;
    private readonly headerOf;
    private readonly proj;
    constructor(registry: WorkspaceRegistrySeam, headerOf: (sessionId: string) => SessionHeader | undefined);
    /** All archived session ids in archive order. */
    listIds(): string[];
    /** Enriched rows for the sidebar section. */
    list(): ArchivedSession[];
    /**
     * Remove one id from the archive set through the registry's serialized
     * mutation path (the exact mirror of the official `archiveSession`).
     * @param sessionId - the archived session to restore.
     */
    restore(sessionId: string): Promise<void>;
}
