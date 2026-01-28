import { NextRequest, NextResponse } from "next/server"

const PISTON_API_URL = "https://emkc.org/api/v2/piston"

export async function POST(req: NextRequest) {
  try {
    const { language, code, input } = await req.json()

    if (!code) {
      return NextResponse.json({ error: "Code is required" }, { status: 400 })
    }

    // Map language names to Piston runtimes if necessary
    // For now, assuming "javascript" maps to "node" or "javascript" depending on Piston version
    // Piston v2 uses "javascript" (node)

    const response = await fetch(`${PISTON_API_URL}/execute`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        language: language === "javascript" ? "javascript" : language,
        version: "*",
        files: [
          {
            content: code,
          },
        ],
        stdin: input || "",
      }),
    })

    console.log(response)
    const result = await response.json()
    return NextResponse.json(result)
  } catch (error) {
    console.error("Execution error:", error)
    return NextResponse.json({ error: "Failed to execute code" }, { status: 500 })
  }
}
