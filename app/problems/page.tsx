import { prisma } from "@/lib/prisma"
import { signOut } from "@/auth"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export const dynamic = "force-dynamic"

export default async function ProblemsPage() {
  const problems = await prisma.problem.findMany({
    orderBy: { createdAt: "asc" },
  })

  return (
    <div className="container mx-auto py-10">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Problems</h1>
        <form
          action={async () => {
            "use server"
            await signOut()
          }}
        >
          <Button variant="outline">Logout</Button>
        </form>
      </div>
      
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[100px]">Status</TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Difficulty</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {problems.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center h-24">
                  No problems found.
                </TableCell>
              </TableRow>
            ) : (
              problems.map((problem) => (
                <TableRow key={problem.id}>
                  <TableCell>
                    {/* TODO: Check user submission status */}
                    <Badge variant="outline">-</Badge>
                  </TableCell>
                  <TableCell className="font-medium">
                    <Link href={`/problems/${problem.slug}`} className="hover:underline">
                      {problem.title}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <Badge variant={
                      problem.difficulty === "Easy" ? "secondary" : 
                      problem.difficulty === "Medium" ? "default" : "destructive"
                    }>
                      {problem.difficulty}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Link href={`/problems/${problem.slug}`}>
                      <Button size="sm">Solve</Button>
                    </Link>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
