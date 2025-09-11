'use client'

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"

export default function AcceptInvitePage() {
  const { token } = useParams()
  const router = useRouter()
  const [status, setStatus] = useState("Loading...")
  const [valid, setValid] = useState(false)
  const [email, setEmail] = useState("") // 👈 added
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")

  useEffect(() => {
    async function verifyInvite() {
      try {
        const res = await fetch(`https://roshan-sodl.onrender.com/api/instructors/verify-invite/${token}/`)
        if (!res.ok) throw new Error("Invalid or expired invite.")
        const data = await res.json()
        setValid(true)
        setEmail(data.email) // 👈 store invite email
        setStatus("Invite verified! Please complete registration.")
      } catch (err: unknown) {
        if (err instanceof Error) {
            setStatus(err.message)
        } else {
            setStatus("An unknown error occurred.")
        }
      }
    }
    verifyInvite()
  }, [token])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    try {
      const res = await fetch(`https://roshan-sodl.onrender.com/api/instructors/accept-invite/${token}/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          first_name: firstName,
          last_name: lastName,
          username,
          password,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Something went wrong")
      alert("Account created successfully! You can now log in.")
      router.push("/login")
    } catch (err: unknown) {
        if (err instanceof Error) {
            alert(err.message)
        } else {
            alert("An unknown error occurred.")
        }
    }
  }

  if (!valid) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <h1 className="text-xl font-bold">Instructor Invitation</h1>
        <p>{status}</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <h1 className="text-xl font-bold">Instructor Invitation</h1>
      <p>{status}</p>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-4 w-64">
        <input
          type="text"
          value={email}
          readOnly // 👈 non-editable
          className="border p-2 rounded bg-gray-100 text-gray-600"
        />
        <input
          type="text"
          placeholder="First Name"
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
          className="border p-2 rounded"
          required
        />
        <input
          type="text"
          placeholder="Last Name"
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
          className="border p-2 rounded"
          required
        />
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="border p-2 rounded"
          required
        />
        <input
          type="password"
          placeholder="Choose Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="border p-2 rounded"
          required
        />
        <button type="submit" className="bg-blue-600 text-white p-2 rounded">
          Complete Registration
        </button>
      </form>
    </div>
  )
}
