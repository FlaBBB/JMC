import { auth, signOut } from "@/auth"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default async function Home() {
  const session = await auth()

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <h1 className="text-4xl font-bold mb-8">JudgeMyCode</h1>
      
      {session ? (
        <div className="text-center space-y-4">
          <p className="text-xl">Welcome, {session.user?.name || session.user?.email}!</p>
          <form
            action={async () => {
              "use server"
              await signOut()
            }}
          >
            <Button type="submit" variant="destructive">Sign Out</Button>
          </form>
          <div className="mt-4">
            <Link href="/problems">
              <Button>Go to Problems</Button>
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-x-4">
          <Link href="/login">
            <Button>Login</Button>
          </Link>
          <Link href="/register">
            <Button variant="outline">Register</Button>
          </Link>
        </div>
      )}
    </main>
  )
}
