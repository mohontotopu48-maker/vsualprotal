import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"

// Delete activity log (MASTER_ADMIN only)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user || session.user.role !== "MASTER_ADMIN") {
      return NextResponse.json({ error: "Unauthorized - Master Admin only" }, { status: 403 })
    }

    const { id } = await params

    await db.activityLog.delete({
      where: { id }
    })

    return NextResponse.json({ message: "Activity log deleted" })
  } catch (error) {
    console.error("Delete activity log error:", error)
    return NextResponse.json({ error: "Failed to delete activity log" }, { status: 500 })
  }
}
