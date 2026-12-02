import { handleApi } from '../server/app.ts'
import { openD1, type D1Database } from '../server/d1.ts'
import { ensureSchema } from '../server/seed.ts'

type R2Bucket = {
  put(
    key: string,
    value: ArrayBuffer | Uint8Array,
    options?: { httpMetadata?: { contentType?: string } },
  ): Promise<unknown>
  get(key: string): Promise<{ arrayBuffer(): Promise<ArrayBuffer>; httpMetadata?: { contentType?: string } } | null>
}

type Env = {
  DB: D1Database
  SONGBOOK_ORIGIN?: string
  YOUTUBE_API_KEY?: string
  /** Google OAuth web client secret for YouTube playlist export (never in the frontend). */
  YOUTUBE_OAUTH_CLIENT_SECRET?: string
  YOUTUBE_OAUTH_CLIENT_ID?: string
  /** R2 bucket for MP3 blobs. audio_url stays a text pointer (/api/audio/…). */
  AUDIO_BUCKET?: R2Bucket
}

/**
 * True only after ensureSchema has finished inside this isolate.
 * Do not cache the promise: with handle_cross_request_promise_resolution a
 * promise created by one request never settles for the next, which breaks login.
 */
let schemaReady = false

async function prepare(env: Env): Promise<void> {
  if (schemaReady) return
  await ensureSchema(openD1(env.DB))
  schemaReady = true
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = env.SONGBOOK_ORIGIN?.trim() || '*'
    if (request.method === 'OPTIONS') return cors(new Response(null, { status: 204 }), origin)
    const url = new URL(request.url)
    try {
      await prepare(env)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error del servidor'
      const busy = /operation was aborted/i.test(message)
      return cors(
        new Response(JSON.stringify({ error: busy ? 'La base estaba ocupada. Vuelve a intentar.' : message }), {
          status: busy ? 503 : 500,
          headers: { 'content-type': 'application/json; charset=utf-8' },
        }),
        origin,
      )
    }
    if (url.pathname === '/' || url.pathname === '') {
      return cors(text('Songbook API. Las rutas van en /api/.'), origin)
    }
    const response = await handleApi(openD1(env.DB), request, {
      YOUTUBE_API_KEY: env.YOUTUBE_API_KEY,
      YOUTUBE_OAUTH_CLIENT_SECRET: env.YOUTUBE_OAUTH_CLIENT_SECRET,
      YOUTUBE_OAUTH_CLIENT_ID: env.YOUTUBE_OAUTH_CLIENT_ID,
      AUDIO_BUCKET: env.AUDIO_BUCKET,
      // Worker cannot run yt-dlp — Admin Extraer MP3 stays blocked here.
    })
    return cors(response, origin)
  },
}

function text(message: string): Response {
  return new Response(message, { status: 200, headers: { 'content-type': 'text/plain; charset=utf-8' } })
}

function cors(response: Response, origin: string): Response {
  const headers = new Headers(response.headers)
  headers.set('access-control-allow-origin', origin)
  headers.set('access-control-allow-headers', 'authorization, content-type')
  headers.set('access-control-allow-methods', 'GET, POST, PUT, DELETE, OPTIONS')
  headers.set('access-control-max-age', '86400')
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers })
}
