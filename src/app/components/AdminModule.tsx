import * as React from "react";
import { toast } from "sonner";

import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Switch } from "./ui/switch";
import { Settings, Shield, Users, Workflow, FileText } from "lucide-react";

import { useAuth } from "@/app/providers/AuthProvider";
import { firebaseEnabled } from "@/lib/firebase";

const roles = [
  { id: 1, name: "Admin", users: 5, permissions: 48, description: "Full system access" },
  { id: 2, name: "Manager", users: 42, permissions: 32, description: "Department management" },
  { id: 3, name: "Employee", users: 1200, permissions: 12, description: "Basic access" }
];

const auditLogs = [
  { id: 1, action: "User created", user: "admin@company.com", target: "sarah.j@company.com", time: "2 hours ago" },
  { id: 2, action: "Role updated", user: "admin@company.com", target: "Manager role", time: "5 hours ago" },
  { id: 3, action: "Workflow modified", user: "hr.admin@company.com", target: "Leave approval flow", time: "1 day ago" },
  { id: 4, action: "Access granted", user: "it.admin@company.com", target: "Finance system", time: "1 day ago" }
];

const integrations = [
  { name: "Slack", status: "connected", lastSync: "5 mins ago" },
  { name: "Google Workspace", status: "connected", lastSync: "10 mins ago" },
  { name: "Microsoft 365", status: "disconnected", lastSync: "Never" },
  { name: "Salesforce", status: "connected", lastSync: "1 hour ago" }
];

export default function AdminModule() {
  const { approveUser, rejectUser, pendingUsers } = useAuth();
  const [busyUid, setBusyUid] = React.useState<string | null>(null);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Admin & Configuration</h1>
        <p className="text-sm text-gray-500 mt-1">Manage roles, permissions, workflows, and system settings</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Roles</p>
                <p className="text-2xl font-semibold text-gray-900 mt-2">12</p>
              </div>
              <Shield className="w-10 h-10 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Active Users</p>
                <p className="text-2xl font-semibold text-gray-900 mt-2">1,247</p>
              </div>
              <Users className="w-10 h-10 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Workflows</p>
                <p className="text-2xl font-semibold text-gray-900 mt-2">28</p>
              </div>
              <Workflow className="w-10 h-10 text-purple-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Integrations</p>
                <p className="text-2xl font-semibold text-gray-900 mt-2">8</p>
              </div>
              <Settings className="w-10 h-10 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* User registration approvals (Firebase) */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>User Registration Approvals</CardTitle>
            <Badge className="bg-orange-50 text-orange-700">
              {firebaseEnabled ? `${pendingUsers.length} pending` : "Firebase not configured"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          {!firebaseEnabled ? (
            <div className="text-sm text-gray-600">
              <p className="font-medium text-gray-900 mb-1">Connect Firebase to enable approvals</p>
              <p>
                Add your Firebase config to <code className="px-1 py-0.5 bg-gray-100 rounded">.env</code> (see
                <code className="px-1 py-0.5 bg-gray-100 rounded ml-1">.env.example</code>), then restart the dev server.
              </p>
            </div>
          ) : pendingUsers.length === 0 ? (
            <p className="text-sm text-gray-600">No pending registrations.</p>
          ) : (
            <div className="space-y-3">
              {pendingUsers.map((u) => (
                <div
                  key={u.uid}
                  className="p-4 border border-gray-200 rounded-lg"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{u.displayName}</p>
                      <p className="text-sm text-gray-600 mt-1">{u.email}</p>
                      <p className="text-xs text-gray-500 mt-1">UID: {u.uid}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        className="bg-green-600 hover:bg-green-700"
                        onClick={async () => {
                          try {
                            setBusyUid(u.uid);
                            await approveUser(u.uid);
                            toast.success("User approved", { description: u.email });
                          } catch (e: any) {
                            toast.error("Failed", { description: e?.message || String(e) });
                          } finally {
                            setBusyUid(null);
                          }
                        }}
                        disabled={busyUid === u.uid}
                      >
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={async () => {
                          try {
                            setBusyUid(u.uid);
                            await rejectUser(u.uid);
                            toast.message("User rejected", { description: u.email });
                          } catch (e: any) {
                            toast.error("Failed", { description: e?.message || String(e) });
                          } finally {
                            setBusyUid(null);
                          }
                        }}
                        disabled={busyUid === u.uid}
                      >
                        Reject
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Role Management</CardTitle>
              <Button
                size="sm"
                className="bg-blue-600 hover:bg-blue-700"
                onClick={() =>
                  toast.message("New Role", {
                    description: "Role builder belum diimplementasikan (placeholder).",
                  })
                }
              >
                <Shield className="w-4 h-4 mr-2" />
                New Role
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {roles.map((role) => (
                <div key={role.id} className="p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <p className="font-medium text-gray-900">{role.name}</p>
                        <Badge className="bg-blue-50 text-blue-700">{role.users} users</Badge>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">{role.description}</p>
                      <p className="text-sm text-gray-500 mt-1">{role.permissions} permissions</p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        toast.message("Edit Role", {
                          description: `Edit role "${role.name}" (placeholder).`,
                        })
                      }
                    >
                      Edit
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>System Settings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">Two-Factor Authentication</p>
                  <p className="text-sm text-gray-500">Require 2FA for all users</p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">Email Notifications</p>
                  <p className="text-sm text-gray-500">Send system notifications via email</p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">Auto Backup</p>
                  <p className="text-sm text-gray-500">Daily automated backups</p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">Maintenance Mode</p>
                  <p className="text-sm text-gray-500">Disable user access temporarily</p>
                </div>
                <Switch />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Integrations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {integrations.map((integration) => (
              <div key={integration.name} className="p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{integration.name}</p>
                    <p className="text-sm text-gray-500 mt-1">Last sync: {integration.lastSync}</p>
                  </div>
                  <Badge 
                    className={
                      integration.status === "connected" 
                        ? "bg-green-50 text-green-700" 
                        : "bg-gray-50 text-gray-700"
                    }
                  >
                    {integration.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Audit Log</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {auditLogs.map((log) => (
              <div key={log.id} className="p-4 border border-gray-200 rounded-lg">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{log.action}</p>
                    <p className="text-sm text-gray-600 mt-1">
                      User: {log.user} • Target: {log.target}
                    </p>
                    <p className="text-sm text-gray-500 mt-1">{log.time}</p>
                  </div>
                  <FileText className="w-5 h-5 text-gray-400" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Workflow Builder</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <Workflow className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="font-medium text-gray-900 mb-2">Visual Workflow Designer</h3>
            <p className="text-sm text-gray-500 mb-6">
              Create and customize approval workflows without coding
            </p>
            <Button
              className="bg-blue-600 hover:bg-blue-700"
              onClick={() =>
                toast.message("Workflow Builder", {
                  description: "Workflow Designer belum diimplementasikan (placeholder).",
                })
              }
            >
              Open Workflow Builder
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
