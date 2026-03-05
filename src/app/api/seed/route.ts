import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

// Seed initial master admin users
export async function POST(request: NextRequest) {
  try {
    // Check if admins already exist
    const existingAdmins = await db.profile.findMany({
      where: { 
        OR: [
          { role: "MASTER_ADMIN" },
          { role: "ADMIN" }
        ]
      }
    })

    if (existingAdmins.length > 0) {
      return NextResponse.json({ 
        message: "Admins already exist", 
        admins: existingAdmins.map(a => ({ email: a.email, name: a.name, role: a.role }))
      })
    }

    // Create default master admins
    const sal = await db.profile.create({
      data: {
        email: "info.vsualdm@gmail.com",
        name: "Sal",
        password: "Vsual@#2026Go",
        role: "MASTER_ADMIN",
        phone: "+1 (562) 944-0500"
      }
    })

    const geo = await db.profile.create({
      data: {
        email: "geovsualdm@gmail.com",
        name: "GEO",
        password: "Vsual@#2026Go",
        role: "MASTER_ADMIN",
        phone: "+44 7453 406618"
      }
    })

    // Create WhatsApp integration
    const whatsapp = await db.whatsAppGroup.create({
      data: {
        name: "VDM Team Group",
        inviteLink: "https://chat.whatsapp.com/Ci9oTOvhtF0IQz96yiR1nI",
        isActive: true
      }
    })

    // Create LLM integrations
    await db.integration.createMany({
      data: [
        {
          name: "google_gemma",
          apiKey: "google/gemma-3n-e4b-it:free",
          isActive: true
        },
        {
          name: "zai_glm",
          apiKey: "z-ai/glm-4.5-air:free",
          isActive: true
        },
        {
          name: "openai_gpt",
          apiKey: "openai/gpt-oss-120b:free",
          isActive: true
        }
      ],
      skipDuplicates: true
    })

    return NextResponse.json({ 
      message: "Database seeded successfully",
      users: [
        { email: sal.email, name: sal.name, role: sal.role },
        { email: geo.email, name: geo.name, role: geo.role }
      ],
      whatsapp: whatsapp.name
    })
  } catch (error) {
    console.error("Seed error:", error)
    return NextResponse.json({ error: "Failed to seed database" }, { status: 500 })
  }
}
