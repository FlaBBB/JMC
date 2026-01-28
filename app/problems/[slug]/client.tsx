"use client"

import CodeEditor from "@/components/CodeEditor"
import { useState } from "react"
import { useParams } from "next/navigation"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

interface ProblemClientProps {
  initialCodeMap: Record<string, string>
  reward: string
}

  export default function ProblemClient({ initialCodeMap, reward }: ProblemClientProps) {
  const params = useParams()
  const [language, setLanguage] = useState("javascript")
  const [output, setOutput] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showReward, setShowReward] = useState(false)
  const [customInput, setCustomInput] = useState("")

  const handleRun = async (code: string) => {
    setOutput(null)
    setError(null)
    setStatus(null)

    try {
      const response = await fetch("/api/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language, code, input: customInput }),
      })


      const result = await response.json()
      console.log(result)

      if (result.run) {
        setOutput(result.run.stdout)
        if (result.run.code !== 0) {
          setError(result.run.stderr || "Runtime Error")
        }
      } else if (result.message) {
        setError(result.message)
      } else {
        setError("Unknown error occurred")
      }
    } catch (err) {
      setError("Failed to execute code")
    }
  }

  const handleSubmit = async (code: string) => {
    setIsSubmitting(true)
    setOutput(null)
    setError(null)
    setStatus(null)
    try {
      const response = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language, code, slug: params.slug }),
      })

      const result = await response.json()

      if (result.status) {
        setStatus(result.status)
        if (result.status === "ACCEPTED") {
          setOutput("All test cases passed! 🎉")
          setShowReward(true)
        } else if (result.status === "WRONG_ANSWER") {
          setError(`Wrong Answer\nInput: ${result.failedCase.input}\nExpected: ${result.failedCase.expected}\nActual: ${result.failedCase.actual}`)
        } else {
          setError(result.error || "Runtime Error")
        }
      } else if (result.error) {
        setError(result.error)
      }
    } catch (err) {
      setError("Failed to submit code")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-2 border-b bg-muted/30">
        <div className="flex items-center gap-2">
           <span className="text-sm font-medium">Language:</span>
           <Select value={language} onValueChange={setLanguage}>
             <SelectTrigger className="w-[180px] h-8 bg-background">
               <SelectValue placeholder="Select Language" />
             </SelectTrigger>
             <SelectContent>
               {Object.keys(initialCodeMap).map((lang) => (
                 <SelectItem key={lang} value={lang}>
                   {lang.charAt(0).toUpperCase() + lang.slice(1)}
                 </SelectItem>
               ))}
             </SelectContent>
           </Select>
        </div>
      </div>

      <div className="flex-1 overflow-hidden relative">
        <CodeEditor
          key={language}
          initialCode={initialCodeMap[language] || ""}
          language={language}
          onRun={handleRun}
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
        />
      </div>

      <div className="h-1/3 border-t bg-background flex flex-col">
        <div className="flex items-center border-b px-4 py-2 bg-muted/30 gap-4">
           <span className="text-sm font-medium">Input / Output</span>
        </div>
        <div className="flex-1 flex overflow-hidden">
           <div className="w-1/2 border-r p-4 flex flex-col">
              <label className="text-xs font-semibold mb-2 text-muted-foreground">Custom Input (stdin)</label>
              <textarea
                className="flex-1 w-full bg-muted/20 border rounded p-2 font-mono text-sm resize-none focus:outline-none focus:ring-1 focus:ring-primary"
                placeholder="Enter input here..."
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
              />
           </div>
           <div className="w-1/2 p-4 overflow-auto font-mono text-sm">
              <label className="text-xs font-semibold mb-2 text-muted-foreground block">Output</label>
              {status && (
                <div className={`mb-2 font-bold ${status === "ACCEPTED" ? "text-green-500" : "text-red-500"}`}>
                  {status}
                </div>
              )}
              {error && <div className="text-red-500 whitespace-pre-wrap">{error}</div>}
              {output && <div className="whitespace-pre-wrap">{output}</div>}
              {!output && !error && !status && (
                <div className="text-muted-foreground">
                  Run or Submit your code to see output...
                </div>
              )}
           </div>
        </div>
      </div>

      <Dialog open={showReward} onOpenChange={setShowReward}>
        <DialogContent className="sm:max-w-md text-center">
          <DialogHeader>
            <DialogTitle className="text-2xl">Congratulations! 🎉</DialogTitle>
            <DialogDescription className="text-lg pt-4 text-foreground">
              {reward}
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-center py-4">
             <Button onClick={() => setShowReward(false)}>Awesome!</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
