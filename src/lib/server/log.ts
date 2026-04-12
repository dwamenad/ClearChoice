/**
 * Structured server logs (one JSON object per line). Safe for log aggregators; never pass secrets or tokens.
 */
export function serverLog(event: string, meta?: Record<string, unknown>) {
  const payload = {
    ts: new Date().toISOString(),
    event,
    ...meta,
  }
  console.log(JSON.stringify(payload))
}
