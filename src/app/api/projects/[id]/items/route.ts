import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"

// Get project items
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params
    const { searchParams } = new URL(request.url)
    const type = searchParams.get("type")

    const where: Record<string, unknown> = { projectId: id }
    if (type) where.type = type

    const items = await db.projectItem.findMany({
      where,
      include: {
        creator: {
          select: { id: true, name: true, email: true, avatar: true }
        },
        dailyPlans: {
          orderBy: { date: "asc" }
        },
        meetingNotes: {
          orderBy: { date: "desc" }
        },
        executionPlans: {
          orderBy: { createdAt: "desc" }
        }
      },
      orderBy: { createdAt: "desc" }
    })

    return NextResponse.json(items)
  } catch (error) {
    console.error("Get project items error:", error)
    return NextResponse.json({ error: "Failed to fetch project items" }, { status: 500 })
  }
}

// Create project item
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params
    const body = await request.json()
    const { type, title, content, customLinks, notes, tags, status } = body

    if (!type || !title) {
      return NextResponse.json({ error: "Type and title are required" }, { status: 400 })
    }

    const item = await db.projectItem.create({
      data: {
        type,
        title,
        content,
        customLinks: customLinks ? JSON.stringify(customLinks) : null,
        notes,
        tags,
        status: status || "DRAFT",
        projectId: id,
        creatorId: session.user.id
      },
      include: {
        creator: {
          select: { id: true, name: true, email: true, avatar: true }
        }
      }
    })

    // Log activity
    await db.activityLog.create({
      data: {
        action: "CREATE",
        entityType: "PROJECT_ITEM",
        entityId: item.id,
        description: `Created ${type}: ${title}`,
        userId: session.user.id
      }
    })

    return NextResponse.json(item)
  } catch (error) {
    console.error("Create project item error:", error)
    return NextResponse.json({ error: "Failed to create project item" }, { status: 500 })
  }
}
