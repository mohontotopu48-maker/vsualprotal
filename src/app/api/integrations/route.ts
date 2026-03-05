import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"

// Get all integrations
export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const integrations = await db.integration.findMany()
    const calendars = await db.calendarIntegration.findMany({
      orderBy: { createdAt: "desc" }
    })
    const whatsappGroups = await db.whatsAppGroup.findMany({
      where: { isActive: true }
    })

    return NextResponse.json({
      integrations,
      calendars,
      whatsappGroups
    })
  } catch (error) {
    console.error("Get integrations error:", error)
    return NextResponse.json({ error: "Failed to fetch integrations" }, { status: 500 })
  }
}

// Update integration settings (admin only)
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user || (session.user.role !== "ADMIN" && session.user.role !== "MASTER_ADMIN")) {
      return NextResponse.json({ error: "Unauthorized - Admin only" }, { status: 401 })
    }

    const body = await request.json()
    const { type, data } = body

    if (type === "calendar") {
      const calendar = await db.calendarIntegration.create({
        data: {
          name: data.name,
          type: data.type || "personal",
          calendarUrl: data.calendarUrl,
          embedCode: data.embedCode,
          isActive: data.isActive ?? true
        }
      })
      return NextResponse.json(calendar)
    }

    if (type === "integration") {
      const integration = await db.integration.upsert({
        where: { name: data.name },
        update: {
          apiKey: data.apiKey,
          apiSecret: data.apiSecret,
          webhookUrl: data.webhookUrl,
          settings: data.settings ? JSON.stringify(data.settings) : null,
          isActive: data.isActive ?? true
        },
        create: {
          name: data.name,
          apiKey: data.apiKey,
          apiSecret: data.apiSecret,
          webhookUrl: data.webhookUrl,
          settings: data.settings ? JSON.stringify(data.settings) : null,
          isActive: data.isActive ?? true
        }
      })
      return NextResponse.json(integration)
    }

    if (type === "whatsapp") {
      const whatsapp = await db.whatsAppGroup.create({
        data: {
          name: data.name,
          inviteLink: data.inviteLink,
          phoneNumbers: data.phoneNumbers
        }
      })
      return NextResponse.json(whatsapp)
    }

    return NextResponse.json({ error: "Invalid integration type" }, { status: 400 })
  } catch (error) {
    console.error("Create integration error:", error)
    return NextResponse.json({ error: "Failed to create integration" }, { status: 500 })
  }
}
