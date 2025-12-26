import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { DashboardHeader } from "@/components/dashboard-header"
import { EmployeeList } from "@/components/employee-list"
import { DashboardStats } from "@/components/dashboard-stats"

export default async function DashboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/login")
  }

  // Fetch employees
  const { data: employees, error: employeesError } = await supabase
    .from("employees")
    .select("*")
    .order("created_at", { ascending: false })

  if (employeesError) {
    console.error("Error fetching employees:", employeesError)
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <DashboardHeader user={user} />
      <main className="flex-1 p-6 md:p-10">
        <div className="mx-auto max-w-7xl space-y-8">
          <div>
            <h1 className="text-balance text-3xl font-bold tracking-tight text-slate-900">Welcome back, Aryan 👋</h1>
            <p className="mt-2 text-pretty text-slate-600">Manage and track your employees</p>
          </div>

          <DashboardStats employees={employees || []} />
          <EmployeeList employees={employees || []} />
        </div>
      </main>
    </div>
  )
}
