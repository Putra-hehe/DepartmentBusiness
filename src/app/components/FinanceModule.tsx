import * as React from "react";
import { useAuth } from "@/app/providers/AuthProvider";
import { toast } from "sonner";

import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "./ui/dialog";
import { Label } from "./ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Textarea } from "./ui/textarea";

import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  FileText,
  Plus,
  Check,
  X,
  ShoppingCart,
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import {
  budgetData as budgetSeed,
  expenseRequests as expenseSeed,
  procurementRequests as procurementSeed,
  monthlySpendData as spendSeed,
  type ExpenseRequest,
  type ProcurementRequest,
} from "@/app/data/mockData";

function formatCurrency(amount: number) {
  return `$${amount.toLocaleString()}`;
}

function downloadTextFile(filename: string, content: string, mime = "text/plain") {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

type ReportType = "pl" | "bs" | "cf" | "bva";
type ReportPeriod = "monthly" | "quarterly" | "yearly";

export default function FinanceModule({
  initialTab = "budgeting",
}: {
  initialTab?: string;
}) {
  const [activeTab, setActiveTab] = React.useState(initialTab);
  React.useEffect(() => setActiveTab(initialTab), [initialTab]);

  const [expenseDialogOpen, setExpenseDialogOpen] = React.useState(false);
  const [selectedProcurement, setSelectedProcurement] = React.useState<
    ProcurementRequest | null
  >(null);

  const [expenseRequests, setExpenseRequests] = React.useState<ExpenseRequest[]>(
    expenseSeed,
  );
  const [procurementRequests, setProcurementRequests] = React.useState<
    ProcurementRequest[]
  >(procurementSeed);

  // Report generation
  const [reportType, setReportType] = React.useState<ReportType | "">("");
  const [reportPeriod, setReportPeriod] = React.useState<ReportPeriod | "">("");
  const [reportPreview, setReportPreview] = React.useState<string>("");
  const [reportDialogOpen, setReportDialogOpen] = React.useState(false);

  // Determine whether the current user is read-only (employee role).
  const { profile } = useAuth();
  // Users are read-only if no profile is loaded or if they are not admin/manager/hr.
  const isReadOnly =
    !profile || (profile.role !== "admin" && profile.role !== "manager" && profile.role !== "hr");

  const totals = React.useMemo(() => {
    const totalBudget = budgetSeed.reduce((s, r) => s + r.budget, 0);
    const totalSpent = budgetSeed.reduce((s, r) => s + r.spent, 0);
    const remaining = budgetSeed.reduce((s, r) => s + r.remaining, 0);
    const pending =
      expenseRequests.filter((e) => e.status === "pending").length +
      procurementRequests.filter((p) => p.status === "pending" || p.status === "in-review")
        .length;
    return { totalBudget, totalSpent, remaining, pending };
  }, [expenseRequests, procurementRequests]);

  const approveExpense = (id: number) => {
    const ex = expenseRequests.find((e) => e.id === id);
    if (!ex) return;
    setExpenseRequests((prev) =>
      prev.map((e) => (e.id === id ? { ...e, status: "approved" } : e)),
    );
    toast.success("Expense request approved", {
      description: `${ex.employee} • ${ex.category} • ${formatCurrency(ex.amount)}`,
    });
  };

  const rejectExpense = (id: number) => {
    const ex = expenseRequests.find((e) => e.id === id);
    if (!ex) return;
    setExpenseRequests((prev) =>
      prev.map((e) => (e.id === id ? { ...e, status: "rejected" } : e)),
    );
    toast.error("Expense request rejected", {
      description: `${ex.employee} • ${ex.category}`,
    });
  };

  const approveProcurement = (id: number) => {
    const req = procurementRequests.find((p) => p.id === id);
    if (!req) return;
    setProcurementRequests((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: "approved" } : p)),
    );
    toast.success("Purchase request approved", {
      description: `${req.item} • ${req.department} • ${formatCurrency(req.amount)}`,
    });
  };

  const rejectProcurement = (id: number) => {
    const req = procurementRequests.find((p) => p.id === id);
    if (!req) return;
    setProcurementRequests((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: "rejected" } : p)),
    );
    toast.error("Purchase request rejected", {
      description: `${req.item} • ${req.department}`,
    });
  };

  const handleSubmitExpense = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Expense claim submitted", {
      description: "(Mock) Data belum tersimpan ke database. Sambungkan ke Firebase Firestore untuk produksi.",
    });
    setExpenseDialogOpen(false);
  };

  const buildReport = React.useCallback(
    (type: ReportType, period: ReportPeriod) => {
      const header = `Financial Report: ${type.toUpperCase()}\nPeriod: ${period}\nGenerated: ${new Date().toISOString()}\n\n`;
      if (type === "bva") {
        const lines = budgetSeed
          .map((r) => {
            const pct = ((r.spent / r.budget) * 100).toFixed(1);
            return `${r.department}: Budget ${formatCurrency(r.budget)} | Spent ${formatCurrency(
              r.spent,
            )} | Remaining ${formatCurrency(r.remaining)} | ${pct}% used`;
          })
          .join("\n");
        return header + lines;
      }

      // Simple mock numbers (replace with real ledger aggregates)
      const revenue = 28700000;
      const expenses = 2245000;
      const net = revenue - expenses;

      if (type === "pl") {
        return (
          header +
          `Revenue: ${formatCurrency(revenue)}\nExpenses: ${formatCurrency(expenses)}\nNet Income: ${formatCurrency(net)}\n`
        );
      }
      if (type === "bs") {
        return (
          header +
          `Assets: ${formatCurrency(15400000)}\nLiabilities: ${formatCurrency(6200000)}\nEquity: ${formatCurrency(
            9200000,
          )}\n`
        );
      }
      // Cash Flow
      return (
        header +
        `Operating Cash Flow: ${formatCurrency(3100000)}\nInvesting Cash Flow: ${formatCurrency(
          -1200000,
        )}\nFinancing Cash Flow: ${formatCurrency(450000)}\nNet Cash Flow: ${formatCurrency(2250000)}\n`
      );
    },
    [],
  );

  const generateReport = () => {
    if (!reportType || !reportPeriod) {
      toast.error("Pilih report dan period terlebih dulu");
      return;
    }
    const content = buildReport(reportType as ReportType, reportPeriod as ReportPeriod);
    setReportPreview(content);
    setReportDialogOpen(true);
    toast.success("Report generated");
  };

  const preselectReport = (type: ReportType) => {
    setReportType(type);
    if (!reportPeriod) setReportPeriod("monthly");
    toast.message("Report selected", { description: type.toUpperCase() });
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            Finance Management
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage budgets, expenses, procurement, and financial reports
          </p>
        </div>

        <Dialog open={expenseDialogOpen} onOpenChange={setExpenseDialogOpen}>
          <Button
            className="bg-blue-600 hover:bg-blue-700"
            onClick={() => {
              if (isReadOnly) return;
              setExpenseDialogOpen(true);
            }}
            disabled={isReadOnly}
          >
            <Plus className="w-4 h-4 mr-2" />
            New Expense Claim
          </Button>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Submit Expense Claim</DialogTitle>
              <DialogDescription>
                This is a mock form. Hook it to Firebase later.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmitExpense} className="space-y-4">
              <div>
                <Label>Category</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="travel">Travel</SelectItem>
                    <SelectItem value="entertainment">Entertainment</SelectItem>
                    <SelectItem value="equipment">Equipment</SelectItem>
                    <SelectItem value="office">Office Supplies</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Amount ($)</Label>
                <Input type="number" placeholder="0.00" />
              </div>
              <div>
                <Label>Description</Label>
                <Textarea placeholder="Provide details about the expense..." />
              </div>
              <div>
                <Label>Receipt Upload</Label>
                <Input type="file" accept="image/*,.pdf" />
              </div>
              <div className="flex gap-3">
                <Button
                  type="submit"
                  className="flex-1 bg-blue-600 hover:bg-blue-700"
                  disabled={isReadOnly}
                >
                  Submit
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={() => setExpenseDialogOpen(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Budget</p>
                <p className="text-2xl font-semibold text-gray-900 mt-2">
                  {formatCurrency(totals.totalBudget)}
                </p>
              </div>
              <DollarSign className="w-10 h-10 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Spent</p>
                <p className="text-2xl font-semibold text-gray-900 mt-2">
                  {formatCurrency(totals.totalSpent)}
                </p>
              </div>
              <TrendingDown className="w-10 h-10 text-orange-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Remaining</p>
                <p className="text-2xl font-semibold text-gray-900 mt-2">
                  {formatCurrency(totals.remaining)}
                </p>
              </div>
              <TrendingUp className="w-10 h-10 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Pending Requests</p>
                <p className="text-2xl font-semibold text-gray-900 mt-2">
                  {totals.pending}
                </p>
              </div>
              <FileText className="w-10 h-10 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Monthly Spend Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Monthly Spend Trend</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={spendSeed}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="month" stroke="#6b7280" />
              <YAxis
                stroke="#6b7280"
                tickFormatter={(v) => `$${Math.round(v / 1000)}k`}
              />
              <Tooltip formatter={(v: any) => [formatCurrency(Number(v)), "Spend"]} />
              <Bar dataKey="amount" fill="#3b82f6" name="Spend ($)" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Tabs Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="budgeting">Budgeting</TabsTrigger>
          <TabsTrigger value="expenses">Expenses</TabsTrigger>
          <TabsTrigger value="procurement">Procurement</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        {/* Budgeting */}
        <TabsContent value="budgeting" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Department Budgets</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {budgetSeed.map((dept) => {
                  const percentUsed = (dept.spent / dept.budget) * 100;
                  return (
                    <div
                      key={dept.department}
                      className="p-4 border border-gray-200 rounded-lg"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <p className="font-medium text-gray-900">
                            {dept.department}
                          </p>
                          <p className="text-sm text-gray-500 mt-1">
                            {formatCurrency(dept.spent)} / {formatCurrency(dept.budget)}
                          </p>
                        </div>
                        <Badge
                          className={
                            percentUsed > 90
                              ? "bg-red-50 text-red-700"
                              : "bg-green-50 text-green-700"
                          }
                        >
                          {percentUsed.toFixed(1)}% used
                        </Badge>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${
                            percentUsed > 90 ? "bg-red-500" : "bg-green-500"
                          }`}
                          style={{ width: `${Math.min(100, percentUsed)}%` }}
                        />
                      </div>
                      <p className="text-sm text-gray-600 mt-2">
                        Remaining: {formatCurrency(dept.remaining)}
                      </p>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Expenses */}
        <TabsContent value="expenses" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Expense Claims</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {expenseRequests.map((expense) => (
                  <div
                    key={expense.id}
                    className="p-4 border border-gray-200 rounded-lg"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <p className="font-medium text-gray-900">
                            {expense.employee}
                          </p>
                          <Badge
                            className={
                              expense.status === "approved"
                                ? "bg-green-50 text-green-700"
                                : expense.status === "rejected"
                                ? "bg-red-50 text-red-700"
                                : "bg-orange-50 text-orange-700"
                            }
                          >
                            {expense.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">
                          {expense.category} • {formatCurrency(expense.amount)}
                        </p>
                        <p className="text-sm text-gray-600 mt-1">
                          {expense.description}
                        </p>
                        <p className="text-sm text-gray-500 mt-1">
                          {expense.date}
                        </p>
                      </div>
                      {expense.status === "pending" && (
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            className="bg-green-600 hover:bg-green-700"
                            disabled={isReadOnly}
                            onClick={() => {
                              if (isReadOnly) return;
                              approveExpense(expense.id);
                            }}
                          >
                            <Check className="w-4 h-4 mr-1" />
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={isReadOnly}
                            onClick={() => {
                              if (isReadOnly) return;
                              rejectExpense(expense.id);
                            }}
                          >
                            <X className="w-4 h-4 mr-1" />
                            Reject
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Procurement */}
        <TabsContent value="procurement" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Purchase Requests</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {procurementRequests.map((request) => (
                  <div
                    key={request.id}
                    className="p-4 border border-gray-200 rounded-lg"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <p className="font-medium text-gray-900">
                            {request.item}
                          </p>
                          <Badge
                            className={
                              request.status === "approved"
                                ? "bg-green-50 text-green-700"
                                : request.status === "rejected"
                                ? "bg-red-50 text-red-700"
                                : request.status === "pending"
                                ? "bg-orange-50 text-orange-700"
                                : "bg-blue-50 text-blue-700"
                            }
                          >
                            {request.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">
                          {request.department} • Qty: {request.quantity} • {formatCurrency(request.amount)}
                        </p>
                        <p className="text-sm text-gray-600 mt-1">
                          Vendor: {request.vendor}
                        </p>
                        <p className="text-sm text-gray-500 mt-1">
                          Requested by: {request.requestedBy}
                        </p>
                      </div>
                      {(request.status === "pending" || request.status === "in-review") && (
                        <Button
                          size="sm"
                          className="bg-blue-600 hover:bg-blue-700"
                          onClick={() => {
                            if (isReadOnly) return;
                            setSelectedProcurement(request);
                          }}
                          disabled={isReadOnly}
                        >
                          <ShoppingCart className="w-4 h-4 mr-1" />
                          Review
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Reports */}
        <TabsContent value="reports" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Financial Reports</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => preselectReport("pl")}
                  >
                    <FileText className="w-4 h-4 mr-2" />
                    Profit & Loss Statement
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => preselectReport("bs")}
                  >
                    <FileText className="w-4 h-4 mr-2" />
                    Balance Sheet
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => preselectReport("cf")}
                  >
                    <FileText className="w-4 h-4 mr-2" />
                    Cash Flow Statement
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => preselectReport("bva")}
                  >
                    <FileText className="w-4 h-4 mr-2" />
                    Budget vs Actual Report
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Export Options</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <Label>Report Type</Label>
                    <Select
                      value={reportType}
                      onValueChange={(v) => setReportType(v as ReportType)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select report" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pl">P&L Statement</SelectItem>
                        <SelectItem value="bs">Balance Sheet</SelectItem>
                        <SelectItem value="cf">Cash Flow</SelectItem>
                        <SelectItem value="bva">Budget vs Actual</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Period</Label>
                    <Select
                      value={reportPeriod}
                      onValueChange={(v) => setReportPeriod(v as ReportPeriod)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select period" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="monthly">Monthly</SelectItem>
                        <SelectItem value="quarterly">Quarterly</SelectItem>
                        <SelectItem value="yearly">Yearly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button
                    className="w-full bg-blue-600 hover:bg-blue-700"
                    onClick={() => {
                      if (isReadOnly) return;
                      generateReport();
                    }}
                    disabled={isReadOnly}
                  >
                    Generate Report
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Procurement review dialog */}
      <Dialog
        open={Boolean(selectedProcurement)}
        onOpenChange={(o) => {
          if (!o) setSelectedProcurement(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Review Purchase Request</DialogTitle>
            <DialogDescription>
              {selectedProcurement?.item} • {selectedProcurement?.department}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-gray-500">Quantity</span>
              <span className="font-medium">{selectedProcurement?.quantity}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-500">Amount</span>
              <span className="font-medium">
                {selectedProcurement ? formatCurrency(selectedProcurement.amount) : ""}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-500">Vendor</span>
              <span className="font-medium">{selectedProcurement?.vendor}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-500">Requested by</span>
              <span className="font-medium">{selectedProcurement?.requestedBy}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-500">Status</span>
              <span className="font-medium">{selectedProcurement?.status}</span>
            </div>
          </div>
          <DialogFooter>
            <Button
              className="bg-green-600 hover:bg-green-700"
              onClick={() => {
                if (!selectedProcurement || isReadOnly) return;
                approveProcurement(selectedProcurement.id);
                setSelectedProcurement(null);
              }}
              disabled={isReadOnly}
            >
              <Check className="w-4 h-4 mr-1" /> Approve
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                if (!selectedProcurement || isReadOnly) return;
                rejectProcurement(selectedProcurement.id);
                setSelectedProcurement(null);
              }}
              disabled={isReadOnly}
            >
              <X className="w-4 h-4 mr-1" /> Reject
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Report preview dialog */}
      <Dialog open={reportDialogOpen} onOpenChange={setReportDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Report Preview</DialogTitle>
            <DialogDescription>
              {reportType ? reportType.toUpperCase() : ""} • {reportPeriod}
            </DialogDescription>
          </DialogHeader>
          <pre className="text-xs bg-gray-50 border border-gray-200 rounded-lg p-4 max-h-[60vh] overflow-auto whitespace-pre-wrap">
            {reportPreview}
          </pre>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                if (!reportPreview || isReadOnly) return;
                const safeType = reportType || "report";
                downloadTextFile(
                  `finance_${safeType}_${reportPeriod || "period"}.txt`,
                  reportPreview,
                );
                toast.success("Downloaded");
              }}
              disabled={!reportPreview || isReadOnly}
            >
              Download (.txt)
            </Button>
            <Button
              className="bg-blue-600 hover:bg-blue-700"
              onClick={() => setReportDialogOpen(false)}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
