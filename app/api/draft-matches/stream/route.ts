import { liveHub } from "@/lib/liveServer"

export const dynamic = "force-dynamic"
// The longest a stream may stay open on Vercel (60 s on the Hobby plan). We close a little before that and
// let the browser reconnect, so it never hits the platform's hard cut-off.
export const maxDuration = 60

const STREAM_LIFETIME_MS = 55_000
const HEARTBEAT_MS = 20_000
const RECONNECT_DELAY_MS = 2_000

export async function GET(request: Request) {
  const encoder = new TextEncoder()
  let cleanup: (close?: boolean) => void = () => {}

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      let closed = false
      const send = (text: string) => {
        if (closed) return
        try {
          controller.enqueue(encoder.encode(text))
        } catch {
          cleanup()
        }
      }

      // Tell the browser how long to wait before reconnecting.
      send(`retry: ${RECONNECT_DELAY_MS}\n\n`)

      const unsubscribe = liveHub.subscribe((matches) =>
        send(`data: ${JSON.stringify({ type: "update", matches })}\n\n`),
      )
      // Named events are invisible to onmessage but let the client see the
      // connection is alive, and stop idle proxies from closing it.
      const heartbeat = setInterval(
        () => send("event: ping\ndata: {}\n\n"),
        HEARTBEAT_MS,
      )
      const lifetime = setTimeout(() => cleanup(true), STREAM_LIFETIME_MS)

      cleanup = (close = false) => {
        if (closed) return
        closed = true
        clearInterval(heartbeat)
        clearTimeout(lifetime)
        unsubscribe()
        if (close) {
          try {
            controller.close()
          } catch {
            // already closed
          }
        }
      }

      request.signal.addEventListener("abort", () => cleanup())
    },
    cancel() {
      cleanup()
    },
  })

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-Accel-Buffering": "no",
    },
  })
}
