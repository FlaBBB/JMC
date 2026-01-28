import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/auth"
import { getDriverCode } from "@/lib/code-execution"

const PISTON_API_URL = "https://emkc.org/api/v2/piston"

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const { code, language, slug } = await req.json()

    if (!code || !slug) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const problem = await prisma.problem.findUnique({
      where: { slug },
    })

    if (!problem) {
      return NextResponse.json({ error: "Problem not found" }, { status: 404 })
    }

    const testCases = problem.testCases as Array<{ input: string; output: string }>
    if (!testCases || testCases.length === 0) {
      return NextResponse.json({ error: "No test cases found" }, { status: 500 })
    }

    // Generate driver code once
    const functionName = problem.functionName || "solution";
    const parameterTypes = problem.parameterTypes as string[] || [];
    const finalCode = getDriverCode(language, code, functionName, parameterTypes);

    let allPassed = true
    let failedCase = null

    // Run test cases sequentially
    for (const tc of testCases) {
      const response = await fetch(`${PISTON_API_URL}/execute`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language: language === "javascript" ? "javascript" : language,
          version: "*",
          files: [{ content: finalCode }],
          stdin: tc.input,
        }),
      })

      const result = await response.json()

      if (result.run && result.run.code === 0) {
        const actual = result.run.stdout.trim()
        const expected = tc.output.trim()

        // Simple string comparison
        // We might need more robust comparison for JSON (ignoring spaces)
        // But for now, trim is a good start.
        
        // Normalize: remove all whitespace for comparison?
        // "[0, 1]" vs "[0,1]"
        const normalize = (str: string) => str.replace(/\s+/g, "");
        
        if (normalize(actual) !== normalize(expected)) {
          allPassed = false
          failedCase = {
            input: tc.input,
            expected: expected,
            actual: actual
          }
          break
        }
      } else {
        // Runtime Error
        allPassed = false
        failedCase = {
          input: tc.input,
          expected: tc.output,
          actual: result.run ? result.run.stderr : (result.message || "Unknown Error")
        }
        break
      }
    }

    const status = allPassed ? "ACCEPTED" : (failedCase?.actual?.includes("Error") ? "ERROR" : "WRONG_ANSWER")

    // Save Submission
    const submission = await prisma.submission.create({
      data: {
        userId: session.user.id!,
        problemId: problem.id,
        code,
        language,
        status,
        output: allPassed ? "All test cases passed!" : `Failed at input: ${failedCase?.input}\nExpected: ${failedCase?.expected}\nActual: ${failedCase?.actual}`,
      },
    })

    return NextResponse.json({
      status,
      submission,
      failedCase
    })

  } catch (error) {
    console.error("Submission error:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
