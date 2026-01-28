import { auth, signOut } from "@/auth"
import { prisma } from "@/lib/prisma"
import { notFound } from "next/navigation"
import { Badge } from "@/components/ui/badge"
import ProblemClient from "./client"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ChevronLeft, LogOut } from "lucide-react"
import ReactMarkdown from "react-markdown"

interface Props {
  params: Promise<{
    slug: string
  }>
}

export default async function ProblemPage(props: Props) {
  const params = await props.params;
  const session = await auth()

  const problem = await prisma.problem.findUnique({
    where: { slug: params.slug },
  })

  if (!problem) {
    notFound()
  }

  return (
    <div className="flex h-screen flex-col">
      <header className="flex items-center justify-between border-b px-6 py-3 bg-background">
        <div className="flex items-center gap-4">
          <Link href="/problems">
            <Button variant="ghost" size="icon" title="Back to Problems">
              <ChevronLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-lg font-semibold">{problem.title}</h1>
            <Badge variant={
              problem.difficulty === "Easy" ? "secondary" :
              problem.difficulty === "Medium" ? "default" : "destructive"
            }>
              {problem.difficulty}
            </Badge>
          </div>
        </div>

        <div className="flex items-center gap-4">
           {session?.user && (
             <span className="text-sm text-muted-foreground hidden md:inline-block">
               {session.user.name || session.user.email}
             </span>
           )}
           <form
             action={async () => {
               "use server"
               await signOut({ redirectTo: "/" })
             }}
           >
             <Button variant="ghost" size="sm" className="gap-2">
               <LogOut className="h-4 w-4" />
               <span className="hidden sm:inline">Sign Out</span>
             </Button>
           </form>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Left Panel: Description */}
        <div className="w-1/2 overflow-y-auto p-6 border-r scrollbar-thin scrollbar-thumb-secondary">
          <div className="prose dark:prose-invert max-w-none">
            <h2 className="text-xl font-bold mb-4">Description</h2>
            <div className="prose dark:prose-invert max-w-none">
            <ReactMarkdown>
              {problem.description}
            </ReactMarkdown>
            </div>
          </div>
        </div>

        {/* Right Panel: Editor */}
        <div className="w-1/2 flex flex-col">
          <ProblemClient
            initialCodeMap={problem.starterCode as Record<string, string> || { javascript: "// Write your code here" }}
            reward={problem.reward || "Great job! 🌟"}
          />
        </div>
      </div>
    </div>
  )
}
