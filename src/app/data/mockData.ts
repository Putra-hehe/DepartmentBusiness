// Centralized mock data used across modules.
//
// Keeping the mock data in one place makes it easier to:
// - power Global Search
// - keep charts consistent
// - gradually migrate the data sources to Firebase later

export type Employee = {
  id: number;
  name: string;
  position: string;
  department: string;
  email: string;
  status: "Active" | "Inactive";
  joinDate: string;
};

export type LeaveRequest = {
  id: number;
  employee: string;
  type: string;
  startDate: string;
  endDate: string;
  days: number;
  status: "pending" | "approved" | "rejected";
  reason: string;
};

export type PerformanceReview = {
  id: number;
  employee: string;
  period: string;
  rating: number;
  status: "completed" | "pending";
  reviewer: string;
};

export type RecruitmentJob = {
  id: number;
  position: string;
  department: string;
  candidates: number;
  stage: string;
  posted: string;
};

export type PayrollRun = {
  id: number;
  period: string;
  runDate: string;
  status: "draft" | "processing" | "completed";
  totalEmployees: number;
  totalNetPay: number;
};

export type LearningCourse = {
  id: number;
  title: string;
  provider: string;
  durationHours: number;
  status: "available" | "in-progress" | "completed";
};

export type BudgetRow = {
  department: string;
  budget: number;
  spent: number;
  remaining: number;
};

export type ExpenseRequest = {
  id: number;
  employee: string;
  amount: number;
  category: string;
  description: string;
  date: string;
  status: "pending" | "approved" | "rejected";
};

export type ProcurementRequest = {
  id: number;
  item: string;
  department: string;
  quantity: number;
  amount: number;
  vendor: string;
  status: "pending" | "approved" | "rejected" | "in-review";
  requestedBy: string;
};

export type MonthlySpendRow = {
  month: string;
  amount: number;
};

export type Project = {
  id: number;
  name: string;
  status: "planning" | "in-progress" | "completed";
  progress: number;
  team: number;
  deadline: string;
};

export type Task = {
  id: number;
  title: string;
  assignee: string;
  priority: "high" | "medium" | "low";
  status: "pending" | "in-progress" | "completed";
};

export type SOP = {
  id: string;
  title: string;
  summary: string;
  steps: string[];
};

export type Lead = {
  id: number;
  company: string;
  contact: string;
  value: number;
  stage: string;
  probability: number;
};

export type SalesRow = {
  month: string;
  revenue: number;
};

export type Ticket = {
  id: string;
  title: string;
  user: string;
  priority: "high" | "medium" | "low";
  status: "pending" | "in-progress" | "resolved";
  created: string;
};

export type Asset = {
  id: number;
  name: string;
  user: string;
  serial: string;
  status: "active" | "retired";
  warranty: string;
};

export type NotificationItem = {
  id: string;
  title: string;
  description: string;
  time: string;
  read: boolean;
  // Optional deep link into the app
  link?: {
    module:
      | "dashboard"
      | "hcm"
      | "finance"
      | "operations"
      | "sales"
      | "it"
      | "management"
      | "admin";
    tab?: string;
  };
  severity?: "info" | "success" | "warning" | "error";
};

export const employees: Employee[] = [
  {
    id: 1,
    name: "Sarah Johnson",
    position: "Senior Engineer",
    department: "Engineering",
    email: "sarah.j@company.com",
    status: "Active",
    joinDate: "2024-03-15",
  },
  {
    id: 2,
    name: "Michael Chen",
    position: "Sales Manager",
    department: "Sales",
    email: "michael.c@company.com",
    status: "Active",
    joinDate: "2023-07-20",
  },
  {
    id: 3,
    name: "Emily Davis",
    position: "Operations Lead",
    department: "Operations",
    email: "emily.d@company.com",
    status: "Active",
    joinDate: "2024-01-10",
  },
  {
    id: 4,
    name: "David Wilson",
    position: "Marketing Specialist",
    department: "Marketing",
    email: "david.w@company.com",
    status: "Active",
    joinDate: "2023-11-05",
  },
  {
    id: 5,
    name: "Lisa Anderson",
    position: "HR Manager",
    department: "HR",
    email: "lisa.a@company.com",
    status: "Active",
    joinDate: "2023-05-12",
  },
];

export const leaveRequests: LeaveRequest[] = [
  {
    id: 1,
    employee: "Sarah Johnson",
    type: "Annual Leave",
    startDate: "2026-01-15",
    endDate: "2026-01-20",
    days: 5,
    status: "pending",
    reason: "Family vacation",
  },
  {
    id: 2,
    employee: "Michael Chen",
    type: "Sick Leave",
    startDate: "2026-01-05",
    endDate: "2026-01-06",
    days: 2,
    status: "approved",
    reason: "Medical appointment",
  },
  {
    id: 3,
    employee: "Emily Davis",
    type: "Annual Leave",
    startDate: "2026-02-01",
    endDate: "2026-02-07",
    days: 6,
    status: "pending",
    reason: "Personal travel",
  },
];

export const performanceReviews: PerformanceReview[] = [
  {
    id: 1,
    employee: "Sarah Johnson",
    period: "Q4 2025",
    rating: 4.5,
    status: "completed",
    reviewer: "Engineering Manager",
  },
  {
    id: 2,
    employee: "Michael Chen",
    period: "Q4 2025",
    rating: 4.8,
    status: "completed",
    reviewer: "Sales Director",
  },
  {
    id: 3,
    employee: "Emily Davis",
    period: "Q4 2025",
    rating: 4.2,
    status: "pending",
    reviewer: "Operations Director",
  },
];

export const recruitmentPipeline: RecruitmentJob[] = [
  {
    id: 1,
    position: "Senior Frontend Developer",
    department: "Engineering",
    candidates: 12,
    stage: "Interview",
    posted: "2025-12-15",
  },
  {
    id: 2,
    position: "Account Executive",
    department: "Sales",
    candidates: 8,
    stage: "Screening",
    posted: "2025-12-20",
  },
  {
    id: 3,
    position: "Product Manager",
    department: "Product",
    candidates: 15,
    stage: "Offer",
    posted: "2025-12-10",
  },
];

export const payrollRuns: PayrollRun[] = [
  {
    id: 1,
    period: "Dec 2025",
    runDate: "2025-12-28",
    status: "completed",
    totalEmployees: 1247,
    totalNetPay: 1850000,
  },
  {
    id: 2,
    period: "Jan 2026",
    runDate: "2026-01-28",
    status: "draft",
    totalEmployees: 1254,
    totalNetPay: 1875000,
  },
];

export const learningCourses: LearningCourse[] = [
  {
    id: 1,
    title: "Security Awareness Training",
    provider: "Internal",
    durationHours: 2,
    status: "available",
  },
  {
    id: 2,
    title: "Leadership Essentials",
    provider: "Coursera",
    durationHours: 8,
    status: "in-progress",
  },
  {
    id: 3,
    title: "Advanced Excel for Finance",
    provider: "Udemy",
    durationHours: 6,
    status: "completed",
  },
];

export const budgetData: BudgetRow[] = [
  { department: "Engineering", budget: 850000, spent: 720000, remaining: 130000 },
  { department: "Sales", budget: 620000, spent: 580000, remaining: 40000 },
  { department: "Marketing", budget: 450000, spent: 390000, remaining: 60000 },
  { department: "Operations", budget: 380000, spent: 310000, remaining: 70000 },
  { department: "HR", budget: 280000, spent: 245000, remaining: 35000 },
];

export const expenseRequests: ExpenseRequest[] = [
  {
    id: 1,
    employee: "Sarah Johnson",
    amount: 1250,
    category: "Travel",
    description: "Client meeting in Singapore",
    date: "2026-01-02",
    status: "pending",
  },
  {
    id: 2,
    employee: "Michael Chen",
    amount: 850,
    category: "Entertainment",
    description: "Client dinner",
    date: "2026-01-01",
    status: "approved",
  },
  {
    id: 3,
    employee: "Emily Davis",
    amount: 2400,
    category: "Equipment",
    description: "New laptop for team member",
    date: "2025-12-30",
    status: "pending",
  },
];

export const procurementRequests: ProcurementRequest[] = [
  {
    id: 1,
    item: "Office Furniture Set",
    department: "Operations",
    quantity: 15,
    amount: 18000,
    vendor: "Office Solutions Inc",
    status: "pending",
    requestedBy: "Emily Davis",
  },
  {
    id: 2,
    item: "Software Licenses",
    department: "Engineering",
    quantity: 50,
    amount: 12500,
    vendor: "Tech Vendor Co",
    status: "approved",
    requestedBy: "Sarah Johnson",
  },
  {
    id: 3,
    item: "Marketing Materials",
    department: "Marketing",
    quantity: 1000,
    amount: 5600,
    vendor: "Print House",
    status: "in-review",
    requestedBy: "David Wilson",
  },
];

export const monthlySpendData: MonthlySpendRow[] = [
  { month: "Jul", amount: 245000 },
  { month: "Aug", amount: 268000 },
  { month: "Sep", amount: 251000 },
  { month: "Oct", amount: 289000 },
  { month: "Nov", amount: 273000 },
  { month: "Dec", amount: 294000 },
];

export const projects: Project[] = [
  {
    id: 1,
    name: "Website Redesign",
    status: "in-progress",
    progress: 65,
    team: 8,
    deadline: "2026-02-15",
  },
  {
    id: 2,
    name: "Mobile App Launch",
    status: "planning",
    progress: 25,
    team: 12,
    deadline: "2026-04-30",
  },
  {
    id: 3,
    name: "CRM Migration",
    status: "in-progress",
    progress: 80,
    team: 6,
    deadline: "2026-01-31",
  },
];

export const tasks: Task[] = [
  {
    id: 1,
    title: "Update API documentation",
    assignee: "Sarah Johnson",
    priority: "high",
    status: "in-progress",
  },
  {
    id: 2,
    title: "Review Q1 marketing plan",
    assignee: "David Wilson",
    priority: "medium",
    status: "pending",
  },
  {
    id: 3,
    title: "Setup CI/CD pipeline",
    assignee: "Michael Chen",
    priority: "high",
    status: "completed",
  },
  {
    id: 4,
    title: "Conduct user testing",
    assignee: "Emily Davis",
    priority: "medium",
    status: "in-progress",
  },
];

export const sops: SOP[] = [
  {
    id: "onboarding",
    title: "Employee Onboarding Process",
    summary: "Standard steps for onboarding new employees.",
    steps: [
      "Create employee profile & system accounts",
      "Assign equipment and workspace",
      "Schedule orientation and team introduction",
      "Complete mandatory trainings",
      "30/60/90 day check-ins",
    ],
  },
  {
    id: "expense-approval",
    title: "Expense Approval Workflow",
    summary: "How expense claims are reviewed and approved.",
    steps: [
      "Employee submits expense claim",
      "Manager reviews and approves/rejects",
      "Finance validates receipt and policy compliance",
      "Payment scheduled and posted to ledger",
    ],
  },
  {
    id: "it-escalation",
    title: "IT Support Escalation",
    summary: "Escalation levels and SLA for IT incidents.",
    steps: [
      "L1 triage (helpdesk)",
      "L2 investigation (specialist)",
      "L3 escalation (engineering/vendor)",
      "Post‑incident review",
    ],
  },
  {
    id: "procurement",
    title: "Procurement Guidelines",
    summary: "Rules for purchasing and vendor selection.",
    steps: [
      "Requestor creates purchase request",
      "Budget owner approval",
      "Procurement requests quotes / selects vendor",
      "PO creation and delivery tracking",
    ],
  },
];

export const leads: Lead[] = [
  {
    id: 1,
    company: "TechCorp Inc",
    contact: "John Smith",
    value: 45000,
    stage: "Proposal",
    probability: 60,
  },
  {
    id: 2,
    company: "Global Solutions",
    contact: "Jane Doe",
    value: 78000,
    stage: "Negotiation",
    probability: 80,
  },
  {
    id: 3,
    company: "Startup XYZ",
    contact: "Bob Johnson",
    value: 32000,
    stage: "Qualification",
    probability: 40,
  },
];

export const salesData: SalesRow[] = [
  { month: "Jul", revenue: 145000 },
  { month: "Aug", revenue: 168000 },
  { month: "Sep", revenue: 151000 },
  { month: "Oct", revenue: 189000 },
  { month: "Nov", revenue: 173000 },
  { month: "Dec", revenue: 194000 },
];

export const tickets: Ticket[] = [
  {
    id: "TKT-1024",
    title: "Laptop not connecting to Wi‑Fi",
    user: "Sarah Johnson",
    priority: "high",
    status: "in-progress",
    created: "2 hours ago",
  },
  {
    id: "TKT-1023",
    title: "Request access to Finance system",
    user: "Michael Chen",
    priority: "medium",
    status: "pending",
    created: "5 hours ago",
  },
  {
    id: "TKT-1022",
    title: "Email not syncing on mobile",
    user: "Emily Davis",
    priority: "low",
    status: "resolved",
    created: "1 day ago",
  },
  {
    id: "TKT-1021",
    title: "Password reset needed",
    user: "David Wilson",
    priority: "medium",
    status: "in-progress",
    created: "3 hours ago",
  },
];

export const assets: Asset[] = [
  {
    id: 1,
    name: 'MacBook Pro 16"',
    user: "Sarah Johnson",
    serial: "MBP-2024-001",
    status: "active",
    warranty: "2026-03-15",
  },
  {
    id: 2,
    name: 'Dell Monitor 27"',
    user: "Michael Chen",
    serial: "DM-2024-045",
    status: "active",
    warranty: "2025-11-20",
  },
  {
    id: 3,
    name: "iPhone 15 Pro",
    user: "Emily Davis",
    serial: "IP-2024-078",
    status: "active",
    warranty: "2026-01-10",
  },
];

export const notificationsSeed: NotificationItem[] = [
  {
    id: "n1",
    title: "New leave request",
    description: "Sarah Johnson submitted a leave request.",
    time: "Just now",
    read: false,
    link: { module: "hcm", tab: "leave" },
    severity: "info",
  },
  {
    id: "n2",
    title: "Expense claim pending",
    description: "Emily Davis submitted an expense claim ($2,400).",
    time: "10 mins ago",
    read: false,
    link: { module: "finance", tab: "expenses" },
    severity: "warning",
  },
  {
    id: "n3",
    title: "Purchase request requires review",
    description: "Office Furniture Set (Operations) is awaiting approval.",
    time: "1 hour ago",
    read: false,
    link: { module: "finance", tab: "procurement" },
    severity: "info",
  },
  {
    id: "n4",
    title: "Ticket escalated",
    description: "TKT‑1024 marked as high priority.",
    time: "2 hours ago",
    read: true,
    link: { module: "it" },
    severity: "error",
  },
  {
    id: "n5",
    title: "Monthly report ready",
    description: "December P&L report is available.",
    time: "Yesterday",
    read: true,
    link: { module: "finance", tab: "reports" },
    severity: "success",
  },
];
