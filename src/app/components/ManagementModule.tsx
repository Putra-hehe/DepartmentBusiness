import * as React from "react";
import { useAuth } from "@/app/providers/AuthProvider";
import { toast } from "sonner";

import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "./ui/dialog";

import {
  TrendingUp,
  Users,
  DollarSign,
  Target,
  CheckCircle2,
  AlertTriangle,
  Check,
  X,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const kpiMetrics = [
  { name: "Revenue Growth", current: "18%", target: "15%", status: "ahead" },
  { name: "Employee Retention", current: "94%", target: "90%", status: "ahead" },
  { name: "Customer Satisfaction", current: "4.6/5", target: "4.5/5", status: "ahead" },
  { name: "Operating Margin", current: "22%", target: "25%", status: "behind" },
];

const departmentPerformance = [
  { department: "Engineering", budget: 850000, spent: 720000, headcount: 420, performance: 92 },
  { department: "Sales", budget: 620000, spent: 580000, headcount: 280, performance: 88 },
  { department: "Marketing", budget: 450000, spent: 390000, headcount: 150, performance: 85 },
  { department: "Operations", budget: 380000, spent: 310000, headcount: 200, performance: 90 },
];

const headcountTrend = [
  { month: "Jan", count: 1180 },
  { month: "Feb", count: 1195 },
  { month: "Mar", count: 1210 },
  { month: "Apr", count: 1225 },
  { month: "May", count: 1235 },
  { month: "Jun", count: 1247 },
];

type ApprovalItem = {
  id: number;
  type: string;
  department: string;
  amount: string;
  requestedBy: string;
  priority: "high" | "medium";
  status: "pending" | "approved" | "rejected";
};

const approvalQueueSeed: ApprovalItem[] = [
  { id: 1, type: "Budget Increase", department: "Engineering", amount: "$50,000", requestedBy: "CTO", priority: "high", status: "pending" },
  { id: 2, type: "New Hire", department: "Sales", amount: "1 position", requestedBy: "Sales Director", priority: "medium", status: "pending" },
  { id: 3, type: "Capital Expenditure", department: "Operations", amount: "$125,000", requestedBy: "COO", priority: "high", status: "pending" },
];

export default function ManagementModule() {
  const [approvalQueue, setApprovalQueue] = React.useState<ApprovalItem[]>(approvalQueueSeed);
  const [selectedApproval, setSelectedApproval] = React.useState<ApprovalItem | null>(null);

  // Determine whether the current user is read-only (employee role).
  const { profile } = useAuth();
  // Users are read-only if no profile is loaded or if they are not admin/manager/hr.
  const isReadOnly =
    !profile || (profile.role !== "admin" && profile.role !== "manager" && profile.role !== "hr");

  const updateApproval = (id: number, status: ApprovalItem["status"]) => {
    setApprovalQueue((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
    const item = approvalQueue.find((i) => i.id === id);
    toast(status === "approved" ? "Approved" : "Rejected", {
      description: item ? `${item.type} • ${item.department}` : undefined,
    });
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">
          Management & Planning
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Executive dashboard with KPIs, workforce planning, and strategic insights
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Revenue</p>
                <p className="text-2xl font-semibold text-gray-900 mt-2">
                  $28.7M
                </p>
                <p className="text-sm text-green-600 mt-1">+18% YoY</p>
              </div>
              <TrendingUp className="w-10 h-10 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Workforce</p>
                <p className="text-2xl font-semibold text-gray-900 mt-2">
                  1,247
                </p>
                <p className="text-sm text-blue-600 mt-1">+67 this year</p>
              </div>
              <Users className="w-10 h-10 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Operating Costs</p>
                <p className="text-2xl font-semibold text-gray-900 mt-2">
                  $2.24M
                </p>
                <p className="text-sm text-orange-600 mt-1">87% of budget</p>
              </div>
              <DollarSign className="w-10 h-10 text-orange-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Strategic Goals</p>
                <p className="text-2xl font-semibold text-gray-900 mt-2">
                  8/12
                </p>
                <p className="text-sm text-purple-600 mt-1">67% completed</p>
              </div>
              <Target className="w-10 h-10 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Key Performance Indicators</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {kpiMetrics.map((kpi) => (
                <div
                  key={kpi.name}
                  className="p-4 border border-gray-200 rounded-lg"
                >
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-medium text-gray-900">{kpi.name}</p>
                    {kpi.status === "ahead" ? (
                      <CheckCircle2 className="w-5 h-5 text-green-600" />
                    ) : (
                      <AlertTriangle className="w-5 h-5 text-orange-600" />
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">Current</p>
                      <p className="text-lg font-semibold text-gray-900">
                        {kpi.current}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-500">Target</p>
                      <p className="text-lg font-semibold text-gray-900">
                        {kpi.target}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Headcount Trend (6 Months)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={headcountTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="month" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  name="Employees"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Department Performance Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-6 py-3 text-sm font-medium text-gray-700">
                    Department
                  </th>
                  <th className="text-left px-6 py-3 text-sm font-medium text-gray-700">
                    Headcount
                  </th>
                  <th className="text-left px-6 py-3 text-sm font-medium text-gray-700">
                    Budget
                  </th>
                  <th className="text-left px-6 py-3 text-sm font-medium text-gray-700">
                    Spent
                  </th>
                  <th className="text-left px-6 py-3 text-sm font-medium text-gray-700">
                    Performance
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {departmentPerformance.map((dept) => (
                  <tr key={dept.department} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      {dept.department}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {dept.headcount}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      ${(dept.budget / 1000).toFixed(0)}K
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      ${(dept.spent / 1000).toFixed(0)}K
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-32 bg-gray-200 rounded-full h-2">
                          <div
                            className="h-2 rounded-full bg-green-500"
                            style={{ width: `${dept.performance}%` }}
                          />
                        </div>
                        <span className="text-sm text-gray-900">
                          {dept.performance}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Executive Approval Queue</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {approvalQueue.map((item) => (
              <div
                key={item.id}
                className="p-4 border border-gray-200 rounded-lg"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 flex-wrap">
                      <p className="font-medium text-gray-900">{item.type}</p>
                      <Badge
                        className={
                          item.priority === "high"
                            ? "bg-red-50 text-red-700"
                            : "bg-orange-50 text-orange-700"
                        }
                      >
                        {item.priority}
                      </Badge>
                      <Badge
                        className={
                          item.status === "approved"
                            ? "bg-green-50 text-green-700"
                            : item.status === "rejected"
                            ? "bg-red-50 text-red-700"
                            : "bg-gray-50 text-gray-700"
                        }
                      >
                        {item.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">
                      {item.department} • Amount: {item.amount}
                    </p>
                    <p className="text-sm text-gray-500 mt-1">
                      Requested by: {item.requestedBy}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      className="bg-green-600 hover:bg-green-700"
                      onClick={() => {
                        if (isReadOnly) return;
                        updateApproval(item.id, "approved");
                      }}
                      disabled={item.status !== "pending" || isReadOnly}
                    >
                      <Check className="w-4 h-4 mr-1" /> Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setSelectedApproval(item)}
                    >
                      Review
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Review dialog */}
      <Dialog
        open={Boolean(selectedApproval)}
        onOpenChange={(o) => {
          if (!o) setSelectedApproval(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Review Approval</DialogTitle>
            <DialogDescription>
              {selectedApproval?.type} • {selectedApproval?.department}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-gray-500">Amount</span>
              <span className="font-medium">{selectedApproval?.amount}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-500">Requested by</span>
              <span className="font-medium">{selectedApproval?.requestedBy}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-500">Priority</span>
              <span className="font-medium">{selectedApproval?.priority}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-500">Status</span>
              <span className="font-medium">{selectedApproval?.status}</span>
            </div>
          </div>
          <DialogFooter>
            <Button
              className="bg-green-600 hover:bg-green-700"
              onClick={() => {
                if (!selectedApproval) return;
                updateApproval(selectedApproval.id, "approved");
                setSelectedApproval(null);
              }}
              disabled={selectedApproval?.status !== "pending"}
            >
              <Check className="w-4 h-4 mr-1" /> Approve
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                if (!selectedApproval) return;
                updateApproval(selectedApproval.id, "rejected");
                setSelectedApproval(null);
              }}
              disabled={selectedApproval?.status !== "pending"}
            >
              <X className="w-4 h-4 mr-1" /> Reject
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
