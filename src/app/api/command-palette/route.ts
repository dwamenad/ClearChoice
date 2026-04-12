import { NextResponse } from "next/server"

import { prisma } from "@/lib/server/prisma"
import { getSessionContext } from "@/lib/server/auth"

export async function GET() {
  const ctx = await getSessionContext()

  if (!ctx || !prisma) {
    return NextResponse.json({ decisions: [], updates: [] })
  }

  const profile = await prisma.lifeProfile.findUnique({
    where: { userId: ctx.user.id },
    select: {
      decisions: {
        orderBy: { createdAt: "desc" },
        take: 5,
        select: { id: true, title: true },
      },
      updates: {
        orderBy: { createdAt: "desc" },
        take: 5,
        select: { id: true, parsedSummary: true },
      },
    },
  })

  return NextResponse.json({
    decisions: profile?.decisions ?? [],
    updates:
      profile?.updates.map((row) => ({
        id: row.id,
        title: row.parsedSummary,
      })) ?? [],
  })
}
