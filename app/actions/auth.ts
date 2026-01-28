"use server"

import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"
import { z } from "zod"
import { signIn } from "@/auth"
import { AuthError } from "next-auth"

const RegisterSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address." }),
  password: z.string().min(6, { message: "Password must be at least 6 characters long." }),
  name: z.string().min(1, { message: "Name is required." }),
})

export type RegisterState = {
  errors?: {
    name?: string[]
    email?: string[]
    password?: string[]
  }
  message?: string | null
}

export async function register(prevState: RegisterState, formData: FormData): Promise<RegisterState> {
  const result = RegisterSchema.safeParse(Object.fromEntries(formData.entries()))

  if (!result.success) {
    return {
      errors: result.error.flatten().fieldErrors,
      message: "Failed to Register.",
    }
  }

  const { email, password, name } = result.data

  const existingUser = await prisma.user.findUnique({
    where: { email },
  })

  if (existingUser) {
    return {
      message: "Email already in use",
    }
  }

  const hashedPassword = await bcrypt.hash(password, 10)

  await prisma.user.create({
    data: {
      email,
      password: hashedPassword,
      name,
    },
  })

  try {
    await signIn("credentials", { email, password, redirectTo: "/" })
  } catch (error) {
    if (error instanceof AuthError) {
      return { message: "Something went wrong during sign in." }
    }
    throw error
  }

  return { message: null }
}

export async function authenticate(prevState: string | undefined, formData: FormData) {
  try {
    const data = Object.fromEntries(formData)
    await signIn("credentials", { 
      email: data.email, 
      password: data.password,
      redirectTo: "/problems" 
    })
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case "CredentialsSignin":
          return "Invalid credentials."
        default:
          return "Something went wrong."
      }
    }
    throw error
  }
}
