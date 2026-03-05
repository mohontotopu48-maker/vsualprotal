import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"

// Get all leads
export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const leads = await db.lead.findMany({
      orderBy: { createdAt: "desc" }
    })

    return NextResponse.json(leads)
  } catch (error) {
    console.error("Get leads error:", error)
    return NextResponse.json({ error: "Failed to fetch leads" }, { status: 500 })
  }
}

// Create new lead (for GHL integration or manual entry)
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { name, email, phone, source, notes, ghlId, status } = body

    if (!name) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 })
    }

    const lead = await db.lead.create({
      data: {
        name,
        email,
        phone,
        source,
        notes,
        ghlId,
        status: status || "NEW"
      }
    })

    return NextResponse.json(lead)
  } catch (error) {
    console.error("Create lead error:", error)
    return NextResponse.json({ error: "Failed to create lead" }, { status: 500 })
  }
}
