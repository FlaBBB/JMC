"use client"

import { register, RegisterState } from "@/app/actions/auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useActionState } from "react"

export default function RegisterPage() {
  const initialState: RegisterState = { message: null, errors: {} }
  const [state, dispatch] = useActionState(register, initialState)

  return (
    <div className="flex h-screen items-center justify-center">
      <form action={dispatch} className="w-full max-w-md space-y-4 p-8 border rounded-lg shadow-md">
        <h1 className="text-2xl font-bold text-center">Register</h1>
        
        {state.message && (
          <p className="text-red-500 text-sm text-center font-medium">{state.message}</p>
        )}

        <div className="space-y-2">
          <Label htmlFor="name">Name</Label>
          <Input id="name" name="name" placeholder="John Doe" required />
          {state.errors?.name && (
            <p className="text-red-500 text-xs">{state.errors.name.join(", ")}</p>
          )}
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" placeholder="john@example.com" required />
          {state.errors?.email && (
            <p className="text-red-500 text-xs">{state.errors.email.join(", ")}</p>
          )}
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input id="password" name="password" type="password" required />
          {state.errors?.password && (
            <p className="text-red-500 text-xs">{state.errors.password.join(", ")}</p>
          )}
        </div>
        
        <Button type="submit" className="w-full">Register</Button>
      </form>
    </div>
  )
}
