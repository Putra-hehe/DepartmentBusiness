import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { useAuth } from "@/app/providers/AuthProvider";

/**
 * A simple profile module that displays the current user's information.
 * Shows display name, email, role, and approval status. If Firebase is not
 * configured or the user data is unavailable, displays placeholder text.
 */
export default function ProfileModule() {
  const { profile } = useAuth();

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">User Profile</h1>
        <p className="text-sm text-gray-500 mt-1">
          View your account details and role information
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Account Details</CardTitle>
        </CardHeader>
        <CardContent>
          {profile ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Name</span>
                <span className="font-medium">{profile.displayName}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Email</span>
                <span className="font-medium">{profile.email}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Role</span>
                <Badge className="bg-blue-50 text-blue-700 capitalize">
                  {profile.role}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Status</span>
                <Badge
                  className={
                    profile.status === "approved"
                      ? "bg-green-50 text-green-700"
                      : profile.status === "pending"
                      ? "bg-orange-50 text-orange-700"
                      : "bg-red-50 text-red-700"
                  }
                  style={{ textTransform: "capitalize" }}
                >
                  {profile.status}
                </Badge>
              </div>
            </div>
          ) : (
            <p className="text-sm text-gray-600">No profile data available.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}