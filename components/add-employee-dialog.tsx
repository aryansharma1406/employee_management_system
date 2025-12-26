"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createClient } from "@/lib/supabase/client"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle } from "lucide-react"
import { useRouter } from "next/navigation"

interface AddEmployeeDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onEmployeeAdded: (employee: any) => void
}

export function AddEmployeeDialog({ open, onOpenChange, onEmployeeAdded }: AddEmployeeDialogProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    department: "",
    position: "",
    hire_date: new Date().toISOString().split("T")[0],
    salary: "",
    status: "active",
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    // Client-side validation
    if (!formData.first_name.trim()) {
      setError("First name is required")
      setIsLoading(false)
      return
    }
    if (!formData.last_name.trim()) {
      setError("Last name is required")
      setIsLoading(false)
      return
    }
    if (!formData.email.trim()) {
      setError("Email is required")
      setIsLoading(false)
      return
    }
    if (!formData.department.trim()) {
      setError("Department is required")
      setIsLoading(false)
      return
    }
    if (!formData.position.trim()) {
      setError("Position is required")
      setIsLoading(false)
      return
    }
    if (!formData.hire_date) {
      setError("Hire date is required")
      setIsLoading(false)
      return
    }
    if (!formData.status) {
      setError("Status is required")
      setIsLoading(false)
      return
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(formData.email)) {
      setError("Please enter a valid email address")
      setIsLoading(false)
      return
    }

    // Validate date format (should be YYYY-MM-DD)
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/
    if (!dateRegex.test(formData.hire_date)) {
      setError("Invalid date format. Please select a valid date.")
      setIsLoading(false)
      return
    }

    // Validate salary if provided
    if (formData.salary && (isNaN(Number.parseFloat(formData.salary)) || Number.parseFloat(formData.salary) < 0)) {
      setError("Salary must be a valid positive number")
      setIsLoading(false)
      return
    }

    // Check if environment variables are set
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      setError("Supabase configuration is missing. Please check your environment variables.")
      setIsLoading(false)
      return
    }

    const supabase = createClient()

    try {
      // Get the current user
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser()

      if (authError) {
        throw new Error(`Authentication error: ${authError.message}`)
      }

      if (!user) {
        throw new Error("You must be logged in to add employees")
      }

      // Prepare the data to insert
      const insertData = {
        user_id: user.id,
        first_name: formData.first_name.trim(),
        last_name: formData.last_name.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim() || null,
        department: formData.department.trim(),
        position: formData.position.trim(),
        hire_date: formData.hire_date,
        salary: formData.salary ? Number.parseFloat(formData.salary) : null,
        status: formData.status,
      }

      const { data, error } = await supabase
        .from("employees")
        .insert(insertData)
        .select()
        .single()

      if (error) {
        // Extract more detailed error message from Supabase
        let errorMessage = error.message || error.details || error.hint || "An error occurred"
        
        // Log the full error for debugging (can be removed in production)
        console.error("Supabase error:", error)
        
        throw new Error(errorMessage)
      }

      if (!data) {
        throw new Error("Failed to create employee. No data returned.")
      }

      onEmployeeAdded(data)
      onOpenChange(false)
      setFormData({
        first_name: "",
        last_name: "",
        email: "",
        phone: "",
        department: "",
        position: "",
        hire_date: new Date().toISOString().split("T")[0],
        salary: "",
        status: "active",
      })
      router.refresh()
    } catch (error: unknown) {
      let errorMessage = "An error occurred"
      
      if (error instanceof Error) {
        errorMessage = error.message
      } else if (typeof error === "object" && error !== null) {
        // Handle Supabase error objects
        const supabaseError = error as { message?: string; details?: string; hint?: string }
        errorMessage = supabaseError.message || supabaseError.details || supabaseError.hint || errorMessage
      }
      
      // Provide user-friendly messages for common errors
      if (errorMessage.includes("duplicate key") || errorMessage.includes("unique constraint")) {
        errorMessage = "An employee with this email already exists. Please use a different email address."
      } else if (errorMessage.includes("violates check constraint")) {
        errorMessage = "Invalid status value. Please select either 'active' or 'inactive'."
      } else if (errorMessage.includes("invalid input syntax for type date")) {
        errorMessage = "Invalid date format. Please select a valid date."
      } else if (errorMessage.includes("not null constraint")) {
        errorMessage = "Please fill in all required fields."
      } else if (errorMessage.includes("You must be logged in")) {
        errorMessage = "You must be logged in to add employees. Please refresh the page and try again."
      }
      
      setError(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Add New Employee</DialogTitle>
          <DialogDescription>Enter the employee details below to add them to the system.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="first_name">First Name *</Label>
                <Input
                  id="first_name"
                  required
                  value={formData.first_name}
                  onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                  disabled={isLoading}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="last_name">Last Name *</Label>
                <Input
                  id="last_name"
                  required
                  value={formData.last_name}
                  onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                  disabled={isLoading}
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                disabled={isLoading}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="+1234567890"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                disabled={isLoading}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="department">Department *</Label>
                <Input
                  id="department"
                  required
                  placeholder="e.g. Engineering"
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  disabled={isLoading}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="position">Position *</Label>
                <Input
                  id="position"
                  required
                  placeholder="e.g. Developer"
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                  disabled={isLoading}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="hire_date">Hire Date *</Label>
                <Input
                  id="hire_date"
                  type="date"
                  required
                  value={formData.hire_date}
                  onChange={(e) => setFormData({ ...formData, hire_date: e.target.value })}
                  disabled={isLoading}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="salary">Salary</Label>
                <Input
                  id="salary"
                  type="number"
                  placeholder="50000"
                  min="0"
                  step="0.01"
                  value={formData.salary}
                  onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
                  disabled={isLoading}
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="status">Status *</Label>
              <Select
                value={formData.status}
                onValueChange={(value) => setFormData({ ...formData, status: value })}
                disabled={isLoading}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Adding..." : "Add Employee"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
