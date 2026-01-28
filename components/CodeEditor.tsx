"use client"

import Editor, { OnMount } from "@monaco-editor/react"
import { useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Loader2, Play } from "lucide-react"

interface CodeEditorProps {
  initialCode: string
  language?: string
  onChange?: (value: string) => void
  onRun?: (code: string) => Promise<void>
  onSubmit?: (code: string) => Promise<void>
  isSubmitting?: boolean
}

export default function CodeEditor({ initialCode, language = "javascript", onChange, onRun, onSubmit, isSubmitting }: CodeEditorProps) {
  const editorRef = useRef<any>(null)
  const [isRunning, setIsRunning] = useState(false)

  const handleEditorDidMount: OnMount = (editor, monaco) => {
    editorRef.current = editor
    
    editor.onDidChangeModelContent(() => {
      onChange?.(editor.getValue())
    })
  }

  const handleRun = async () => {
    if (!editorRef.current || !onRun) return
    setIsRunning(true)
    const code = editorRef.current.getValue()
    try {
      await onRun(code)
    } finally {
      setIsRunning(false)
    }
  }

  const handleSubmit = async () => {
    if (!editorRef.current || !onSubmit) return
    const code = editorRef.current.getValue()
    await onSubmit(code)
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 border-b bg-muted/50">
        <span className="text-sm font-medium">Editor ({language})</span>
        <div className="space-x-2">
          <Button size="sm" variant="secondary" onClick={handleRun} disabled={isRunning || isSubmitting}>
            {isRunning ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Play className="mr-2 h-4 w-4" />}
            Run
          </Button>
          <Button size="sm" onClick={handleSubmit} disabled={isRunning || isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Submit
          </Button>
        </div>
      </div>
      <div className="flex-1 overflow-hidden">
        <Editor
          height="100%"
          defaultLanguage={language}
          defaultValue={initialCode}
          theme="vs-dark"
          onMount={handleEditorDidMount}
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            scrollBeyondLastLine: false,
            automaticLayout: true,
            fixedOverflowWidgets: true,
          }}
        />
      </div>
    </div>
  )
}
