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

import {
  Users,
  Clock,
  Award,
  Target,
  Search,
} from "lucide-react";

import {
  employees as employeesSeed,
  leaveRequests as leaveRequestsSeed,
  performanceReviews as performanceReviewsSeed,
  recruitmentPipeline as recruitmentPipelineSeed,
  payrollRuns as payrollRunsSeed,
  learningCourses as learningCoursesSeed,
  type Employee,
  type LeaveRequest,
  type PerformanceReview,
  type RecruitmentJob,
  type PayrollRun,
  type LearningCourse,
} from "@/app/data/mockData";

function formatCurrency(amount: number) {
  return `$${amount.toLocaleString()}`;
}

export default function HCMModule({
  initialTab = "employees",
}: {
  initialTab?: string;
}) {
  const [activeTab, setActiveTab] = React.useState(initialTab);

  React.useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const [employeeQuery, setEmployeeQuery] = React.useState("");

  const [employees, setEmployees] = React.useState<Employee[]>(employeesSeed);
  const [leaveRequests, setLeaveRequests] = React.useState<LeaveRequest[]>(
    leaveRequestsSeed,
  );
  const [performanceReviews, setPerformanceReviews] =
    React.useState<PerformanceReview[]>(performanceReviewsSeed);
  const [recruitmentPipeline] = React.useState<RecruitmentJob[]>(
    recruitmentPipelineSeed,
  );
  const [payrollRuns] = React.useState<PayrollRun[]>(payrollRunsSeed);
  const [learningCourses, setLearningCourses] = React.useState<LearningCourse[]>(
    learningCoursesSeed,
  );

  // Determine whether the current user is read-only (employee role).
  const { profile } = useAuth();
  // Users are read-only if no profile is loaded or if they are not admin/manager/hr.
  const isReadOnly =
    !profile || (profile.role !== "admin" && profile.role !== "manager" && profile.role !== "hr");

  // Dialog selections
  const [selectedEmployee, setSelectedEmployee] = React.useState<Employee | null>(null);
  const [selectedReview, setSelectedReview] = React.useState<PerformanceReview | null>(null);
  const [selectedJob, setSelectedJob] = React.useState<RecruitmentJob | null>(null);
  const [selectedPayroll, setSelectedPayroll] = React.useState<PayrollRun | null>(null);
  const [selectedCourse, setSelectedCourse] = React.useState<LearningCourse | null>(null);

  const filteredEmployees = React.useMemo(() => {
    const q = employeeQuery.trim().toLowerCase();
    if (!q) return employees;
    return employees.filter((e) => {
      const haystack = `${e.name} ${e.position} ${e.department} ${e.email}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [employeeQuery, employees]);

  const pendingLeaveCount = leaveRequests.filter((r) => r.status === "pending").length;
  const pendingPerformanceCount = performanceReviews.filter(
    (r) => r.status === "pending",
  ).length;

  const approveLeave = (id: number) => {
    const req = leaveRequests.find((r) => r.id === id);
    if (!req) return;
    setLeaveRequests((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: "approved" } : r)),
    );
    toast.success("Leave approved", {
      description: `${req.employee} • ${req.type} (${req.days} days)`,
    });
  };

  const rejectLeave = (id: number) => {
    const req = leaveRequests.find((r) => r.id === id);
    if (!req) return;
    setLeaveRequests((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: "rejected" } : r)),
    );
    toast.error("Leave rejected", {
      description: `${req.employee} • ${req.type}`,
    });
  };

  const toggleCourseStatus = (id: number) => {
    if (isReadOnly) return;
    setLearningCourses((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        const nextStatus =
          c.status === "available"
            ? "in-progress"
            : c.status === "in-progress"
            ? "completed"
            : "completed";
        return { ...c, status: nextStatus };
      }),
    );
    toast.success("Course updated");
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">
          Human Capital Management
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Manage recruitment, employees, time & leave, payroll, performance, and learning.
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Employees</p>
                <p className="text-2xl font-semibold text-gray-900 mt-2">
                  {employees.length}
                </p>
              </div>
              <Users className="w-10 h-10 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Pending Leave</p>
                <p className="text-2xl font-semibold text-gray-900 mt-2">
                  {pendingLeaveCount}
                </p>
              </div>
              <Clock className="w-10 h-10 text-orange-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Performance Reviews</p>
                <p className="text-2xl font-semibold text-gray-900 mt-2">
                  {performanceReviews.length}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {pendingPerformanceCount} pending
                </p>
              </div>
              <Award className="w-10 h-10 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Open Positions</p>
                <p className="text-2xl font-semibold text-gray-900 mt-2">
                  {recruitmentPipeline.length}
                </p>
              </div>
              <Target className="w-10 h-10 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="employees">Employees</TabsTrigger>
          <TabsTrigger value="leave">Time & Leave</TabsTrigger>
          <TabsTrigger value="payroll">Payroll</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="learning">Learning</TabsTrigger>
          <TabsTrigger value="recruitment">Recruitment</TabsTrigger>
        </TabsList>

        {/* Employees */}
        <TabsContent value="employees" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <CardTitle>Employee Directory</CardTitle>
                <div className="flex gap-2 w-full sm:w-auto">
                  <div className="relative flex-1 sm:w-72">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                      placeholder="Search employees..."
                      className="pl-10"
                      value={employeeQuery}
                      onChange={(e) => setEmployeeQuery(e.target.value)}
                    />
                  </div>
                  <Button
                    className="bg-blue-600 hover:bg-blue-700"
                    onClick={() =>
                      toast.message("Add Employee", {
                        description:
                          "Hook this button to a form + Firebase Firestore later.",
                      })
                    }
                    disabled={isReadOnly}
                  >
                    + Add
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="text-left px-6 py-3 text-sm font-medium text-gray-700">
                        Employee
                      </th>
                      <th className="text-left px-6 py-3 text-sm font-medium text-gray-700">
                        Department
                      </th>
                      <th className="text-left px-6 py-3 text-sm font-medium text-gray-700">
                        Status
                      </th>
                      <th className="text-left px-6 py-3 text-sm font-medium text-gray-700">
                        Join Date
                      </th>
                      <th className="text-right px-6 py-3 text-sm font-medium text-gray-700">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filteredEmployees.map((employee) => (
                      <tr key={employee.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div>
                            <p className="text-sm font-medium text-gray-900">
                              {employee.name}
                            </p>
                            <p className="text-sm text-gray-500">
                              {employee.position}
                            </p>
                            <p className="text-xs text-gray-400">
                              {employee.email}
                            </p>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {employee.department}
                        </td>
                        <td className="px-6 py-4">
                          <Badge
                            className={
                              employee.status === "Active"
                                ? "bg-green-50 text-green-700"
                                : "bg-gray-50 text-gray-700"
                            }
                          >
                            {employee.status}
                          </Badge>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {employee.joinDate}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setSelectedEmployee(employee)}
                          >
                            View
                          </Button>
                        </td>
                      </tr>
                    ))}
                    {filteredEmployees.length === 0 && (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-6 py-10 text-center text-sm text-gray-500"
                        >
                          No employees found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Time & Leave */}
        <TabsContent value="leave" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Leave Requests</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {leaveRequests.map((request) => {
                  const isPending = request.status === "pending";
                  return (
                    <div
                      key={request.id}
                      className="p-4 border border-gray-200 rounded-lg"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-gray-900">
                              {request.employee}
                            </p>
                            <Badge
                              className={
                                request.status === "approved"
                                  ? "bg-green-50 text-green-700"
                                  : request.status === "rejected"
                                  ? "bg-red-50 text-red-700"
                                  : "bg-orange-50 text-orange-700"
                              }
                            >
                              {request.status}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600 mt-1">
                            {request.type} • {request.startDate} → {request.endDate} (
                            {request.days} days)
                          </p>
                          <p className="text-sm text-gray-500 mt-1">
                            Reason: {request.reason}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            className="bg-green-600 hover:bg-green-700"
                            disabled={!isPending || isReadOnly}
                            onClick={() => {
                              if (!isReadOnly) approveLeave(request.id);
                            }}
                          >
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={!isPending || isReadOnly}
                            onClick={() => {
                              if (!isReadOnly) rejectLeave(request.id);
                            }}
                          >
                            Reject
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Payroll */}
        <TabsContent value="payroll" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Payroll Runs</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {payrollRuns.map((run) => (
                  <div
                    key={run.id}
                    className="p-4 border border-gray-200 rounded-lg"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-gray-900">{run.period}</p>
                          <Badge
                            className={
                              run.status === "completed"
                                ? "bg-green-50 text-green-700"
                                : run.status === "processing"
                                ? "bg-blue-50 text-blue-700"
                                : "bg-gray-50 text-gray-700"
                            }
                          >
                            {run.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">
                          Run date: {run.runDate}
                        </p>
                        <p className="text-sm text-gray-500 mt-1">
                          Employees: {run.totalEmployees} • Net Pay: {formatCurrency(run.totalNetPay)}
                        </p>
                      </div>
                      <Button size="sm" variant="outline" onClick={() => setSelectedPayroll(run)}>
                        View
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Performance */}
        <TabsContent value="performance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Performance Reviews</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {performanceReviews.map((review) => (
                  <div
                    key={review.id}
                    className="p-4 border border-gray-200 rounded-lg"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-gray-900">
                            {review.employee}
                          </p>
                          <Badge
                            className={
                              review.status === "completed"
                                ? "bg-green-50 text-green-700"
                                : "bg-orange-50 text-orange-700"
                            }
                          >
                            {review.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">
                          Period: {review.period} • Rating: {review.rating}/5
                        </p>
                        <p className="text-sm text-gray-500 mt-1">
                          Reviewer: {review.reviewer}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedReview(review)}
                      >
                        View Details
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Learning */}
        <TabsContent value="learning" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Learning & Development</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {learningCourses.map((course) => (
                  <div
                    key={course.id}
                    className="p-4 border border-gray-200 rounded-lg"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-gray-900">{course.title}</p>
                          <Badge
                            className={
                              course.status === "completed"
                                ? "bg-green-50 text-green-700"
                                : course.status === "in-progress"
                                ? "bg-blue-50 text-blue-700"
                                : "bg-gray-50 text-gray-700"
                            }
                          >
                            {course.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">
                          Provider: {course.provider}
                        </p>
                        <p className="text-sm text-gray-500 mt-1">
                          Duration: {course.durationHours} hours
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setSelectedCourse(course)}
                        >
                          View
                        </Button>
                        <Button
                          size="sm"
                          className="bg-blue-600 hover:bg-blue-700"
                          onClick={() => toggleCourseStatus(course.id)}
                          disabled={isReadOnly}
                        >
                          Update
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Recruitment */}
        <TabsContent value="recruitment" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Recruitment Pipeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recruitmentPipeline.map((job) => (
                  <div
                    key={job.id}
                    className="p-4 border border-gray-200 rounded-lg"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{job.position}</p>
                        <p className="text-sm text-gray-600 mt-1">
                          {job.department} • {job.candidates} candidates
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <Badge className="bg-blue-50 text-blue-700">
                            {job.stage}
                          </Badge>
                          <span className="text-sm text-gray-500">
                            Posted: {job.posted}
                          </span>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedJob(job)}
                      >
                        View Pipeline
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Employee dialog */}
      <Dialog
        open={Boolean(selectedEmployee)}
        onOpenChange={(o) => {
          if (!o) setSelectedEmployee(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Employee Details</DialogTitle>
            <DialogDescription>
              {selectedEmployee?.name} — {selectedEmployee?.position}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-gray-500">Department</span>
              <span className="font-medium text-gray-900">
                {selectedEmployee?.department}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-500">Email</span>
              <span className="font-medium text-gray-900">
                {selectedEmployee?.email}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-500">Status</span>
              <span className="font-medium text-gray-900">
                {selectedEmployee?.status}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-500">Join Date</span>
              <span className="font-medium text-gray-900">
                {selectedEmployee?.joinDate}
              </span>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedEmployee(null)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Performance dialog */}
      <Dialog
        open={Boolean(selectedReview)}
        onOpenChange={(o) => {
          if (!o) setSelectedReview(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Performance Review</DialogTitle>
            <DialogDescription>
              {selectedReview?.employee} • {selectedReview?.period}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-gray-500">Status</span>
              <span className="font-medium">{selectedReview?.status}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-500">Reviewer</span>
              <span className="font-medium">{selectedReview?.reviewer}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-500">Rating</span>
              <span className="font-medium">{selectedReview?.rating}/5</span>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedReview(null)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Recruitment dialog */}
      <Dialog
        open={Boolean(selectedJob)}
        onOpenChange={(o) => {
          if (!o) setSelectedJob(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Recruitment Pipeline</DialogTitle>
            <DialogDescription>
              {selectedJob?.position} • {selectedJob?.department}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-gray-500">Stage</span>
              <span className="font-medium">{selectedJob?.stage}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-500">Candidates</span>
              <span className="font-medium">{selectedJob?.candidates}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-500">Posted</span>
              <span className="font-medium">{selectedJob?.posted}</span>
            </div>
          </div>
          <DialogFooter>
            <Button
              className="bg-blue-600 hover:bg-blue-700"
              onClick={() => {
                toast.message("Pipeline", {
                  description: "In a real app, open candidate kanban board here.",
                });
              }}
            >
              Open Candidate Board
            </Button>
            <Button variant="outline" onClick={() => setSelectedJob(null)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Payroll dialog */}
      <Dialog
        open={Boolean(selectedPayroll)}
        onOpenChange={(o) => {
          if (!o) setSelectedPayroll(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Payroll Details</DialogTitle>
            <DialogDescription>{selectedPayroll?.period}</DialogDescription>
          </DialogHeader>
          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-gray-500">Status</span>
              <span className="font-medium">{selectedPayroll?.status}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-500">Run Date</span>
              <span className="font-medium">{selectedPayroll?.runDate}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-500">Total Employees</span>
              <span className="font-medium">{selectedPayroll?.totalEmployees}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-500">Total Net Pay</span>
              <span className="font-medium">
                {selectedPayroll ? formatCurrency(selectedPayroll.totalNetPay) : ""}
              </span>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedPayroll(null)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Course dialog */}
      <Dialog
        open={Boolean(selectedCourse)}
        onOpenChange={(o) => {
          if (!o) setSelectedCourse(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Course Details</DialogTitle>
            <DialogDescription>{selectedCourse?.title}</DialogDescription>
          </DialogHeader>
          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-gray-500">Provider</span>
              <span className="font-medium">{selectedCourse?.provider}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-500">Duration</span>
              <span className="font-medium">{selectedCourse?.durationHours}h</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-500">Status</span>
              <span className="font-medium">{selectedCourse?.status}</span>
            </div>
          </div>
          <DialogFooter>
            <Button
              className="bg-blue-600 hover:bg-blue-700"
              onClick={() => {
                if (!selectedCourse) return;
                toggleCourseStatus(selectedCourse.id);
              }}
            >
              Update Status
            </Button>
            <Button variant="outline" onClick={() => setSelectedCourse(null)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
