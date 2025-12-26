import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, UserCheck, UserX, DollarSign, RefreshCw } from "lucide-react"

interface Employee {
  id: string
  status: string
  salary: number | null
}

interface DashboardStatsProps {
  employees: Employee[]
}

export function DashboardStats({ employees }: DashboardStatsProps) {
  const totalEmployees = employees.length
  const activeEmployees = employees.filter((emp) => emp.status === "active").length
  const inactiveEmployees = employees.filter((emp) => emp.status === "inactive").length
  const totalSalary = employees
    .filter((emp) => emp.status === "active")
    .reduce((sum, emp) => sum + (emp.salary || 0), 0)

  const stats = [
    {
      title: "Total Employees",
      value: totalEmployees,
      icon: Users,
      description: "All registered employees",
    },
    {
      title: "Active Employees",
      value: activeEmployees,
      icon: UserCheck,
      description: "Currently working",
    },
    {
      title: "Inactive Employees",
      value: inactiveEmployees,
      icon: UserX,
      description: "Not currently active",
    },
    {
      title: "Total Payroll",
      value: `$${totalSalary.toLocaleString()}`,
      icon: DollarSign,
      description: "Active employees only",
    },
  ]

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-xs text-slate-600">
        <RefreshCw className="h-3 w-3" />
        <span>Live data synced from database</span>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">{stat.title}</CardTitle>
                <Icon className="h-4 w-4 text-slate-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-slate-900">{stat.value}</div>
                <p className="text-xs text-slate-600">{stat.description}</p>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
