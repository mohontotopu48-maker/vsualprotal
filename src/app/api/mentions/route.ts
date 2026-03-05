import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"

// Get mentions (received or sent)
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const type = searchParams.get("type") // "received" or "sent"

    const where = type === "sent" 
      ? { senderId: session.user.id }
      : { receiverId: session.user.id }

    const mentions = await db.mention.findMany({
      where,
      include: {
        sender: {
          select: { id: true, name: true, email: true, avatar: true }
        },
        receiver: {
          select: { id: true, name: true, email: true, avatar: true }
        }
      },
      orderBy: { createdAt: "desc" }
    })

    return NextResponse.json(mentions)
  } catch (error) {
    console.error("Get mentions error:", error)
    return NextResponse.json({ error: "Failed to fetch mentions" }, { status: 500 })
  }
}

// Create mention
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { receiverId, type, title, content } = body

    if (!receiverId || !type || !title || !content) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 })
    }

    const mention = await db.mention.create({
      data: {
        type,
        title,
        content,
        senderId: session.user.id,
        receiverId
      },
      include: {
        sender: {
          select: { id: true, name: true, email: true, avatar: true }
        },
        receiver: {
          select: { id: true, name: true, email: true, avatar: true }
        }
      }
    })

    // Log activity
    await db.activityLog.create({
      data: {
        action: "CREATE",
        entityType: "MENTION",
        entityId: mention.id,
        description: `Sent mention to ${mention.receiver.name}: ${title}`,
        userId: session.user.id
      }
    })

    return NextResponse.json(mention)
  } catch (error) {
    console.error("Create mention error:", error)
    return NextResponse.json({ error: "Failed to create mention" }, { status: 500 })
  }
}

// Mark mention as read
export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { id } = body

    const mention = await db.mention.update({
      where: { id, receiverId: session.user.id },
      data: { isRead: true }
    })

    return NextResponse.json(mention)
  } catch (error) {
    console.error("Update mention error:", error)
    return NextResponse.json({ error: "Failed to update mention" }, { status: 500 })
  }
}
