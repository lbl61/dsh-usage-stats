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
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';
import { zstdDecompressSync } from 'node:zlib';
/**
 * Zstandard frame magic as a little-endian uint32: the frame starts with the
 * bytes 28 B5 2F FD, which `readUInt32LE` reads as 0xFD2FB528 (4247762216).
 */
const ZSTD_MAGIC = 0xfd2fb528;
/** Locate complete zstd frames; a torn final frame is dropped, not fatal. */
function scanZstdFrames(buffer) {
    const frames = [];
    let offset = 0;
    while (offset < buffer.length) {
        const start = offset;
        if (buffer.length - offset < 4 || buffer.readUInt32LE(offset) !== ZSTD_MAGIC)
            break;
        offset += 4;
        if (offset >= buffer.length)
            break;
        const descriptor = buffer.readUInt8(offset);
        offset += 1;
        if ((descriptor & 24) !== 0)
            break;
        const contentSizeFlag = descriptor >>> 6;
        const singleSegment = (descriptor & 32) !== 0;
        const checksum = (descriptor & 4) !== 0;
        const dictionaryFlag = descriptor & 3;
        const dictionaryBytes = dictionaryFlag === 3 ? 4 : dictionaryFlag;
        const contentSizeBytes = contentSizeFlag === 0 ? (singleSegment ? 1 : 0) : 1 << contentSizeFlag;
        const remainingHeaderBytes = (singleSegment ? 0 : 1) + dictionaryBytes + contentSizeBytes;
        if (buffer.length - offset < remainingHeaderBytes)
            break;
        offset += remainingHeaderBytes;
        let lastBlock = false;
        while (!lastBlock) {
            if (buffer.length - offset < 3)
                return frames;
            const blockHeader = buffer.readUIntLE(offset, 3);
            offset += 3;
            lastBlock = (blockHeader & 1) !== 0;
            const blockType = (blockHeader >>> 1) & 3;
            const blockSize = blockHeader >>> 3;
            if (blockType === 3)
                return frames;
            const payloadBytes = blockType === 1 ? 1 : blockSize;
            if (buffer.length - offset < payloadBytes)
                return frames;
            offset += payloadBytes;
        }
        if (checksum) {
            if (buffer.length - offset < 4)
                return frames;
            offset += 4;
        }
        frames.push({ start, end: offset });
    }
    return frames;
}
/** Decode one session artifact to JSONL text ('' on failure). */
function decodeSessionLog(path) {
    try {
        const buffer = readFileSync(path);
        if (buffer.length === 0)
            return '';
        if (path.toLowerCase().endsWith('.zstd')) {
            const frames = scanZstdFrames(buffer);
            let out = '';
            for (const frame of frames) {
                try {
                    out += zstdDecompressSync(buffer.subarray(frame.start, frame.end)).toString('utf8');
                }
                catch {
                    // one corrupt frame never kills the whole log
                }
            }
            return out;
        }
        return buffer.toString('utf8');
    }
    catch {
        return '';
    }
}
/** 'YYYY-MM-DD' in the host's local timezone (lexicographic = chronological). */
function dayKey(time) {
    const d = new Date(time);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}
/** Decode just the first zstd frame (enough for the session header line). */
function decodeFirstFrame(path) {
    try {
        const buffer = readFileSync(path);
        if (buffer.length === 0)
            return '';
        const frames = scanZstdFrames(buffer);
        if (frames.length === 0)
            return '';
        return zstdDecompressSync(buffer.subarray(frames[0].start, frames[0].end)).toString('utf8');
    }
    catch {
        return '';
    }
}
/** Locate one session's artifact and read only its header (first zstd frame). */
export function readSessionHeader(root, sessionId) {
    const file = listSessionLogs(root).find((path) => path.includes(`session-${sessionId}`) || path.includes(sessionId));
    if (file === undefined)
        return undefined;
    const text = decodeFirstFrame(file);
    if (text === '')
        return undefined;
    const events = eventsOfLine(text.split('\n', 1)[0]);
    const header = events.find((event) => event.type === 'session');
    if (header === undefined)
        return undefined;
    return {
        id: String(header.id ?? sessionId),
        createdAt: typeof header.createdAt === 'number' ? header.createdAt : 0,
        cwd: typeof header.cwd === 'string' ? header.cwd : undefined,
    };
}
/** 'M月D日' label for a day key. */
function dayLabel(key) {
    const [, m, d] = key.split('-');
    return `${Number(m)}月${Number(d)}日`;
}
/** Parse one JSONL line into events (rows are single events in rc.6). */
function eventsOfLine(line) {
    try {
        const event = JSON.parse(line);
        if (typeof event !== 'object' || event === null)
            return [];
        if (event.type === 'packed') {
            const inner = Array.isArray(event.events) ? event.events : Array.isArray(event.data) ? event.data : [];
            return inner;
        }
        return [event];
    }
    catch {
        return [];
    }
}
/** Default sessions root: $DSH_HOME/sessions or ~/.dsh/sessions. */
function defaultSessionsRoot() {
    const home = process.env.DSH_HOME || join(homedir(), '.dsh');
    return join(home, 'sessions');
}
/** Walk the session tree for artifact files (zstd preferred, plaintext legacy). */
function listSessionLogs(root) {
    const out = [];
    const visit = (dir) => {
        let entries;
        try {
            entries = readdirSync(dir, { withFileTypes: true });
        }
        catch {
            return;
        }
        for (const entry of entries) {
            const full = join(dir, entry.name);
            if (entry.isDirectory())
                visit(full);
            else if (entry.isFile() && (entry.name === 'session.jsonl.zstd' || entry.name === 'session.jsonl')) {
                out.push(full);
            }
        }
    };
    visit(root);
    return out;
}
/**
 * The stats service: owns the per-file aggregate cache and folds range
 * queries over it.
 */
export class UsageStatsService {
    root;
    cache = new Map();
    constructor(options = {}) {
        this.root = options.sessionsRoot?.trim() ? options.sessionsRoot : defaultSessionsRoot();
    }
    /** Resolved sessions store root. */
    get sessionsRoot() {
        return this.root;
    }
    /** Read one session log, honoring the (mtime, size) cache. */
    loadFile(path) {
        let stat;
        try {
            stat = statSync(path);
        }
        catch {
            this.cache.delete(path);
            return { mtimeMs: 0, size: 0, days: new Map(), hasActivity: false };
        }
        const cached = this.cache.get(path);
        if (cached !== undefined && cached.mtimeMs === stat.mtimeMs && cached.size === stat.size)
            return cached;
        const days = new Map();
        let hasActivity = false;
        let currentModel = null;
        const text = decodeSessionLog(path);
        for (const line of text.split('\n')) {
            for (const event of eventsOfLine(line)) {
                switch (event.type) {
                    case 'request/header': {
                        const model = event.data?.header?.config?.model;
                        if (typeof model === 'string' && model !== '')
                            currentModel = model;
                        break;
                    }
                    case 'assistant/message': {
                        const usage = event.data?.usage;
                        if (typeof usage !== 'object' || usage === null)
                            break;
                        const tokens = (typeof usage.inputTokens === 'number' && usage.inputTokens > 0 ? usage.inputTokens : 0) +
                            (typeof usage.outputTokens === 'number' && usage.outputTokens > 0 ? usage.outputTokens : 0) +
                            (typeof usage.cacheReadTokens === 'number' && usage.cacheReadTokens > 0 ? usage.cacheReadTokens : 0);
                        const day = dayKey(typeof event.time === 'number' ? event.time : Date.now());
                        const bucket = days.get(day) ?? { tokens: 0, messages: 0, models: new Map() };
                        bucket.tokens += tokens;
                        bucket.messages += 1;
                        const model = currentModel ?? 'unknown';
                        bucket.models.set(model, (bucket.models.get(model) ?? 0) + tokens);
                        days.set(day, bucket);
                        hasActivity = true;
                        break;
                    }
                    case 'user/message': {
                        const day = dayKey(typeof event.time === 'number' ? event.time : Date.now());
                        const bucket = days.get(day) ?? { tokens: 0, messages: 0, models: new Map() };
                        bucket.messages += 1;
                        days.set(day, bucket);
                        hasActivity = true;
                        break;
                    }
                    default:
                        break;
                }
            }
        }
        const aggregate = { mtimeMs: stat.mtimeMs, size: stat.size, days, hasActivity };
        if (this.cache.size > 512)
            this.cache.clear();
        this.cache.set(path, aggregate);
        return aggregate;
    }
    /**
     * Compute the stats envelope.
     * @param rangeDays - trend/heatmap window length; 7, 30, or 0 for all time.
     */
    compute(rangeDays) {
        const files = listSessionLogs(this.root);
        const range = rangeDays > 0 ? rangeDays : 0;
        const now = Date.now();
        // All-time folds.
        const dayMap = new Map();
        const modelTokens = new Map();
        let totalTokens = 0;
        let messageCount = 0;
        let sessionCount = 0;
        for (const file of files) {
            const aggregate = this.loadFile(file);
            if (!aggregate.hasActivity)
                continue;
            let sessionActive = false;
            for (const [day, bucket] of aggregate.days) {
                // All-time totals always count; the range only gates the trend window.
                const all = dayMap.get(day) ?? { tokens: 0, messages: 0, models: new Map() };
                all.tokens += bucket.tokens;
                all.messages += bucket.messages;
                for (const [model, tokens] of bucket.models) {
                    all.models.set(model, (all.models.get(model) ?? 0) + tokens);
                    modelTokens.set(model, (modelTokens.get(model) ?? 0) + tokens);
                }
                dayMap.set(day, all);
                totalTokens += bucket.tokens;
                messageCount += bucket.messages;
                sessionActive = true;
            }
            if (sessionActive)
                sessionCount += 1;
        }
        // Trend window: fill every day from rangeStart..today with zero rows.
        const daily = [];
        const heatmap = [];
        const activeDays = dayMap.size;
        if (range > 0) {
            const cursor = new Date(now);
            cursor.setHours(0, 0, 0, 0);
            const first = new Date(cursor.getTime() - (range - 1) * 86_400_000);
            for (let i = 0; i < range; i += 1) {
                const date = dayKey(first.getTime() + i * 86_400_000);
                const bucket = dayMap.get(date);
                const models = {};
                if (bucket !== undefined) {
                    for (const [model, tokens] of bucket.models)
                        models[model] = tokens;
                }
                daily.push({
                    date,
                    label: dayLabel(date),
                    total: bucket?.tokens ?? 0,
                    messages: bucket?.messages ?? 0,
                    models,
                });
                heatmap.push({
                    date,
                    label: dayLabel(date),
                    messages: bucket?.messages ?? 0,
                    tokens: bucket?.tokens ?? 0,
                });
            }
        }
        else {
            for (const [date, bucket] of [...dayMap.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1))) {
                const models = {};
                for (const [model, tokens] of bucket.models)
                    models[model] = tokens;
                daily.push({ date, label: dayLabel(date), total: bucket.tokens, messages: bucket.messages, models });
                heatmap.push({ date, label: dayLabel(date), messages: bucket.messages, tokens: bucket.tokens });
            }
        }
        // Model ranking (all-time, by tokens, desc).
        const ranked = [...modelTokens.entries()].sort((a, b) => b[1] - a[1]);
        const models = ranked.map(([model, tokens]) => ({
            model,
            tokens,
            share: totalTokens > 0 ? tokens / totalTokens : 0,
        }));
        const topModel = models.length > 0 ? { model: models[0].model, share: models[0].share } : null;
        // Streak: consecutive active days ending today (or yesterday if today is
        // still quiet), walking all history.
        let streak = 0;
        const today = dayKey(now);
        let cursor = today;
        if (!dayMap.has(cursor)) {
            const yesterday = new Date(now);
            yesterday.setDate(yesterday.getDate() - 1);
            cursor = dayKey(yesterday.getTime());
        }
        while (dayMap.has(cursor)) {
            streak += 1;
            const prev = new Date(cursor + 'T00:00:00');
            prev.setDate(prev.getDate() - 1);
            cursor = dayKey(prev.getTime());
        }
        return {
            rangeDays: range,
            generatedAt: now,
            totalTokens,
            sessionCount,
            messageCount,
            activeDays,
            streak,
            topModel,
            daily,
            models,
            heatmap,
            scannedFiles: files.length,
        };
    }
}
//# sourceMappingURL=stats.js.map