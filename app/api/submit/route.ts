import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/auth"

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

    // Construct Driver Code (JavaScript specific for MVP)
    // We assume the user code defines the function expected by the problem.
    // We will append code to call the function with test inputs and print the result.
    
    let driverCode = code + "\n\n"
    
    // Helper to compare arrays/objects if needed, but for now we rely on JSON.stringify
    
    driverCode += `
    const testCases = ${JSON.stringify(testCases)};
    
    // We wrap execution to catch errors
    try {
      testCases.forEach((tc, index) => {
        // We use eval to parse the input arguments from string "arg1, arg2"
        // This is necessary because we stored input as a string of args.
        // In a real system, we might store args as an array.
        
        // Hacky way to call the function with arguments string:
        // We assume the function name is known or we just execute the expression.
        // But we don't know the function name easily unless we parse the code.
        // However, the starter code usually gives the function name.
        // Let's assume the user didn't change the function name.
        
        // Better approach:
        // We can inject the call: console.log(JSON.stringify(funcName(args)))
        // But we need funcName.
        
        // Alternative:
        // We can wrap the user code in a way that returns the function, or just rely on global scope.
        // Let's try to extract function name from starterCode or just hardcode for MVP if we can't parse.
        // Wait, "Two Sum" -> "twoSum".
        // Let's try to regex find "function \w+"
      });
    } catch (e) {
      console.error(e);
    }
    `

    // Actually, a simpler driver for Piston:
    // Just append console.logs for each test case.
    // We need to know the function name.
    // Let's extract it from the problem starter code or description?
    // Or just regex the user code for "function name(".
    
    const functionNameMatch = code.match(/function\s+(\w+)/)
    const functionName = functionNameMatch ? functionNameMatch[1] : null
    
    if (!functionName) {
       return NextResponse.json({ error: "Could not identify function name" }, { status: 400 })
    }

    const runTestsCode = testCases.map(tc => {
      return `console.log(JSON.stringify(${functionName}(${tc.input})));`
    }).join("\n")

    const finalCode = code + "\n\n" + runTestsCode

    const response = await fetch(`${PISTON_API_URL}/execute`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        language: language === "javascript" ? "javascript" : language,
        version: "*",
        files: [{ content: finalCode }],
      }),
    })

    const result = await response.json()
    
    if (result.run && result.run.code === 0) {
      const outputs = result.run.stdout.trim().split("\n")
      
      let allPassed = true
      let failedCase = null

      // Check if we have enough outputs
      if (outputs.length !== testCases.length) {
        allPassed = false
        failedCase = {
          input: "Execution Mismatch",
          expected: "N/A",
          actual: result.run.stdout
        }
      } else {
        for (let i = 0; i < testCases.length; i++) {
          // Normalize strings for comparison (remove whitespace?)
          // JSON.stringify might add spaces.
          // Let's try simple trim comparison.
          const expected = testCases[i].output.trim()
          const actual = outputs[i].trim()
          
          if (expected !== actual) {
            allPassed = false
            failedCase = {
              input: testCases[i].input,
              expected: expected,
              actual: actual
            }
            break
          }
        }
      }

      const status = allPassed ? "ACCEPTED" : "WRONG_ANSWER"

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

    } else {
      // Runtime Error
      const submission = await prisma.submission.create({
        data: {
          userId: session.user.id!,
          problemId: problem.id,
          code,
          language,
          status: "ERROR",
          output: result.run ? result.run.stderr : result.message,
        },
      })
      
      return NextResponse.json({
        status: "ERROR",
        submission,
        error: result.run ? result.run.stderr : result.message
      })
    }

  } catch (error) {
    console.error("Submission error:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
