import { NextRequest, NextResponse } from "next/server";
import { getDriverCode } from "@/lib/code-execution";
import { prisma } from "@/lib/prisma";

const PISTON_API_URL = "https://emkc.org/api/v2/piston";

export async function POST(req: NextRequest) {
  try {
    const { language, code, input, slug } = await req.json();

    if (!code) {
      return NextResponse.json({ error: "Code is required" }, { status: 400 });
    }

    let functionName = null;
    let parameterTypes: string[] = [];

    // If slug is provided, fetch problem details
    if (slug) {
      const problem = await prisma.problem.findUnique({
        where: { slug },
        select: { functionName: true, parameterTypes: true }
      });
      if (problem) {
        functionName = problem.functionName;
        parameterTypes = problem.parameterTypes as string[];
      }
    }

    // Fallback for function name if not found in DB (e.g. for JS/Python regex)
    if (!functionName) {
      if (language === "javascript") {
        const match = code.match(/function\s+(\w+)/);
        functionName = match ? match[1] : "solution";
      } else if (language === "python") {
        const match = code.match(/def\s+(\w+)/);
        functionName = match ? match[1] : "solution";
      } else if (language === "php") {
        const match = code.match(/function\s+(\w+)/);
        functionName = match ? match[1] : "solution";
      } else {
         // For C/C++, we need function name from DB or assume standard
         functionName = "solution";
      }
    }

    const finalCode = getDriverCode(language, code, functionName!, parameterTypes);

    console.log("finalCode:\n```\n" + finalCode + "\n```");
    console.log("input:", input);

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
            content: finalCode,
          },
        ],
        stdin: input || "",
      }),
    });

    const result = await response.json();
    console.log("result:", result);
    return NextResponse.json(result);
  } catch (error) {
    console.error("Execution error:", error);
    return NextResponse.json(
      { error: "Failed to execute code" },
      { status: 500 },
    );
  }
}
