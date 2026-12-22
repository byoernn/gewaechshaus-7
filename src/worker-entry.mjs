// Einstieg für Cloudflare (wrangler.toml, main). Die Diag-Route kommt aus dem Kern (ab v0.6.1).
import { handleDiag } from 'truegames-core/server';
import { createWorker } from './worker.mjs';

export default createWorker(handleDiag);
