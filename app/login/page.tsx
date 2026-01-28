"use client"

import { authenticate } from "@/app/actions/auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useActionState } from "react"

export default function LoginPage() {
  const [errorMessage, dispatch] = useActionState(authenticate, undefined)

  return (
    <div className="flex h-screen items-center justify-center">
      <form action={dispatch} className="w-full max-w-md space-y-4 p-8 border rounded-lg shadow-md">
        <h1 className="text-2xl font-bold text-center">Login</h1>
        {errorMessage && <p className="text-red-500 text-sm">{errorMessage}</p>}
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" placeholder="john@example.com" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input id="password" name="password" type="password" required />
        </div>
        <Button type="submit" className="w-full">Login</Button>
      </form>
    </div>
  )
}
