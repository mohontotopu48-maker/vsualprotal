import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"

// Get activity logs (MASTER_ADMIN only)
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Only MASTER_ADMIN can view all logs
    if (session.user.role !== "MASTER_ADMIN") {
      return NextResponse.json({ error: "Forbidden - Master Admin only" }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get("limit") || "100")
    const offset = parseInt(searchParams.get("offset") || "0")
    const action = searchParams.get("action")
    const entityType = searchParams.get("entityType")

    const where: Record<string, unknown> = {}
    if (action) where.action = action
    if (entityType) where.entityType = entityType

    const logs = await db.activityLog.findMany({
      where,
      include: {
        user: {
          select: { id: true, name: true, email: true, role: true, avatar: true }
        }
      },
      orderBy: { createdAt: "desc" },
      take: limit,
      skip: offset
    })

    const total = await db.activityLog.count({ where })

    return NextResponse.json({ logs, total })
  } catch (error) {
    console.error("Get activity logs error:", error)
    return NextResponse.json({ error: "Failed to fetch activity logs" }, { status: 500 })
  }
}

// Delete activity log (MASTER_ADMIN only)
export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Only MASTER_ADMIN can delete logs
    if (session.user.role !== "MASTER_ADMIN") {
      return NextResponse.json({ error: "Forbidden - Master Admin only" }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")

    if (!id) {
      return NextResponse.json({ error: "Log ID is required" }, { status: 400 })
    }

    await db.activityLog.delete({
      where: { id }
    })

    return NextResponse.json({ message: "Activity log deleted successfully" })
  } catch (error) {
    console.error("Delete activity log error:", error)
    return NextResponse.json({ error: "Failed to delete activity log" }, { status: 500 })
  }
}
