import { NextResponse } from "next/server"

import { getLifeProfileExportPayload } from "@/lib/server/clearchoice-data"
import { getSessionContext } from "@/lib/server/auth"
import { serverLog } from "@/lib/server/log"

export async function GET() {
  const ctx = await getSessionContext()

  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const payload = await getLifeProfileExportPayload(ctx.user.id)

    if (!payload) {
      return NextResponse.json({ error: "No life profile" }, { status: 404 })
    }

    const exportedAt = new Date().toISOString()
    const filename = `clearchoice-export-${exportedAt.slice(0, 10)}.json`

    serverLog("export.data_download", { userId: ctx.user.id })

    return NextResponse.json(
      {
        exportedAt,
        exportVersion: 1,
        lifeProfile: payload,
      },
      {
        headers: {
          "Content-Disposition": `attachment; filename="${filename}"`,
          "Cache-Control": "no-store",
        },
      },
    )
  } catch (error) {
    serverLog("export.data_failed", {
      userId: ctx.user.id,
      message: error instanceof Error ? error.message : "unknown",
    })
    return NextResponse.json({ error: "Export failed" }, { status: 500 })
  }
}
