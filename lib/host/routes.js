/**
 * /usage-stats/* HTTP routes on the shared webserver: one read-only JSON
 * endpoint the dashboard fetches. Loopback-only, same judgment as the
 * sibling panel plugins (a LAN-exposed dsh web must not serve local session
 * usage data to unpaired devices).
 * @module dsh-usage-stats/host/routes
 */
import { appendFileSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';
function json(res, payload, status = 200) {
    const body = JSON.stringify(payload);
    res.writeHead(status, {
        'content-type': 'application/json; charset=utf-8',
        'content-length': Buffer.byteLength(body),
        'cache-control': 'no-store',
    });
    res.end(body);
}
/** Loopback trust fence (socket address + Host header + same-origin markers). */
function isLoopbackRequest(request) {
    const address = request.socket.remoteAddress;
    if (address !== '127.0.0.1' && address !== '::1' && address !== '::ffff:127.0.0.1')
        return false;
    const host = request.headers.host;
    if (typeof host !== 'string')
        return false;
    let hostUrl;
    try {
        hostUrl = new URL(`http://${host}`);
    }
    catch {
        return false;
    }
    if (hostUrl.hostname !== '127.0.0.1' && hostUrl.hostname !== 'localhost' && hostUrl.hostname !== '[::1]')
        return false;
    if (request.headers['sec-fetch-site'] === 'cross-site')
        return false;
    const origin = request.headers.origin;
    if (origin === undefined)
        return true;
    try {
        return new URL(origin).host === hostUrl.host;
    }
    catch {
        return false;
    }
}
/** Parse the days query param: 7, 30, 0 (all) — anything else defaults to 7. */
function parseDays(url) {
    const raw = url.searchParams.get('days');
    const value = raw === null ? 7 : Number(raw);
    if (Number.isFinite(value) && (value === 7 || value === 30 || value === 0))
        return value;
    return 7;
}
/**
 * Register the routes. The handler runs synchronously inside the webserver
 * call (the engine is CPU-bound and fast: per-file caches make repeat
 * queries near-instant).
 * @param ctx - host context with webServer.
 * @param service - the stats service.
 * @param archive - the archived-session service.
 * @returns the route disposers.
 */
export function registerStatsRoutes(ctx, service, archive) {
    const handler = async (req, res) => {
        if (!isLoopbackRequest(req)) {
            json(res, { ok: false, error: { code: 'forbidden', message: 'forbidden: loopback-only' } }, 403);
            return;
        }
        const url = new URL(req.url ?? '/', 'http://x');
        if (url.pathname === '/usage-stats/stats' || url.pathname === '/usage-stats/archived' || url.pathname === '/usage-stats/ping') {
            if (req.method !== 'GET') {
                res.writeHead(405);
                res.end();
                return;
            }
        }
        else if (url.pathname === '/usage-stats/archive/restore') {
            if (req.method !== 'POST') {
                res.writeHead(405);
                res.end();
                return;
            }
        }
        else {
            json(res, { ok: false, error: { code: 'not-found', message: 'unknown route' } }, 404);
            return;
        }
        if (url.pathname === '/usage-stats/stats') {
            try {
                const stats = service.compute(parseDays(url));
                json(res, { ok: true, value: stats });
            }
            catch (error) {
                ctx.logger?.warn?.('dsh-usage-stats: stats failed: ' + String(error));
                json(res, { ok: false, error: { code: 'internal', message: String(error) } }, 500);
            }
            return;
        }
        if (url.pathname === '/usage-stats/archived') {
            // Archived-session list (sidebar section). Read-only.
            try {
                json(res, { ok: true, value: archive.list() });
            }
            catch (error) {
                ctx.logger?.warn?.('dsh-usage-stats: archived failed: ' + String(error));
                json(res, { ok: false, error: { code: 'internal', message: String(error) } }, 500);
            }
            return;
        }
        if (url.pathname === '/usage-stats/archive/restore') {
            // Unarchive one session through the registry's serialized mutation path.
            const id = url.searchParams.get('id') ?? '';
            if (id === '') {
                json(res, { ok: false, error: { code: 'bad-request', message: 'missing id' } }, 400);
                return;
            }
            try {
                await archive.restore(id);
                json(res, { ok: true, value: { id } });
            }
            catch (error) {
                ctx.logger?.warn?.('dsh-usage-stats: restore failed: ' + String(error));
                json(res, { ok: false, error: { code: 'internal', message: String(error) } }, 500);
            }
            return;
        }
        if (url.pathname === '/usage-stats/ping') {
            // Client-liveness trace: lets the host side observe apply/open/close
            // without a browser console.
            try {
                const home = process.env.DSH_HOME || join(homedir(), '.dsh');
                appendFileSync(join(home, 'super-injector', 'dsh-usage-stats-client.log'), `${new Date().toISOString()} ${url.searchParams.get('a') ?? 'ping'}\n`);
            }
            catch {
                // tracing must never fail the request
            }
            json(res, { ok: true, value: { at: Date.now() } });
            return;
        }
        json(res, { ok: false, error: { code: 'not-found', message: 'unknown route' } }, 404);
    };
    return ctx.webServer.register({ kind: 'prefix', path: '/usage-stats', handler });
}
//# sourceMappingURL=routes.js.map