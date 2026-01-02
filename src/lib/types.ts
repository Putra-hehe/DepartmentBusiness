// Extend UserRole to include HR.
// An HR role has privileges similar to manager role for approving requests.
export type UserRole = "employee" | "manager" | "hr" | "admin";

export type ApprovalStatus = "pending" | "approved" | "rejected";

export type UserProfile = {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  status: ApprovalStatus;
  createdAt: unknown;
  approvedAt?: unknown;
  rejectedAt?: unknown;
};
