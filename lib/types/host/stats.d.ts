/**
 * Usage-stats engine: scans the dsh session log store
 * (`<DSH_HOME|~/.dsh>/sessions`), decodes the concatenated-zstd-frame JSONL
 * artifacts, and folds the event stream into usage aggregates.
 *
 * Event contract (verified against dsh 0.1.0-rc.6 writers):
 * - `session`        header: id / createdAt / cwd
 * - `request/header` data.header.config.{provider,model} — the model in force
 * - `assistant/message` data.usage.{inputTokens,outputTokens,cacheReadTokens}
 * - `user/message`   one user message
 *
 * Every other event is ignored. Per-file aggregates are cached by
 * (mtimeMs, size) so repeat queries only re-decode changed logs.
 * @module dsh-usage-stats/host/stats
 */
/** Per-model token totals, desc. */
export interface ModelUsage {
    model: string;
    tokens: number;
    share: number;
}
/** One day of the trend window. */
export interface DayUsage {
    date: string;
    label: string;
    total: number;
    messages: number;
    models: Record<string, number>;
}
/** One heatmap cell. */
export interface HeatCell {
    date: string;
    label: string;
    messages: number;
    tokens: number;
}
/** The full stats envelope served to the client. */
export interface UsageStats {
    rangeDays: number;
    generatedAt: number;
    totalTokens: number;
    sessionCount: number;
    messageCount: number;
    activeDays: number;
    streak: number;
    topModel: {
        model: string;
        share: number;
    } | null;
    daily: DayUsage[];
    models: ModelUsage[];
    heatmap: HeatCell[];
    scannedFiles: number;
}
/** Session-log header (first JSONL line of a session artifact). */
export interface SessionHeader {
    id: string;
    createdAt: number;
    cwd?: string;
}
/** Locate one session's artifact and read only its header (first zstd frame). */
export declare function readSessionHeader(root: string, sessionId: string): SessionHeader | undefined;
/**
 * The stats service: owns the per-file aggregate cache and folds range
 * queries over it.
 */
export declare class UsageStatsService {
    private readonly root;
    private readonly cache;
    constructor(options?: {
        sessionsRoot?: string;
    });
    /** Resolved sessions store root. */
    get sessionsRoot(): string;
    /** Read one session log, honoring the (mtime, size) cache. */
    private loadFile;
    /**
     * Compute the stats envelope.
     * @param rangeDays - trend/heatmap window length; 7, 30, or 0 for all time.
     */
    compute(rangeDays: number): UsageStats;
}
