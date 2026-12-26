import { NextRequest, NextResponse } from "next/server";
import { getAllSubmissions } from "@/lib/storage";

export async function POST(request: NextRequest) {
  try {
    const adminPassword = process.env.ADMIN_PASSWORD?.trim();

    if (!adminPassword) {
      return NextResponse.json(
        {
          error:
            "Admin password is not configured on the server. Set ADMIN_PASSWORD in your environment variables.",
        },
        { status: 500 }
      );
    }

    const body = await request.json().catch(() => null);
    const providedPassword =
      body && typeof body.password === "string" ? body.password : "";

    if (!providedPassword || providedPassword !== adminPassword) {
      return NextResponse.json(
        { error: "Incorrect admin password. Access denied." },
        { status: 401 }
      );
    }

    const { submissions, source } = await getAllSubmissions();

    return NextResponse.json({
      total: submissions.length,
      source,
      submissions,
    });
  } catch (error) {
    console.error("Admin fetch error:", error);
    return NextResponse.json(
      { error: "Unable to load submissions right now." },
      { status: 500 }
    );
  }
}
