import * as React from "react";

import AppShell from "@/app/AppShell";
import AuthPage from "@/app/pages/AuthPage";
import PendingApprovalPage from "@/app/pages/PendingApprovalPage";
import { AuthProvider, useAuth } from "@/app/providers/AuthProvider";
import { Toaster } from "@/app/components/ui/sonner";

function AppContent() {
  const { firebaseEnabled, user, profile, loading, guest } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-sm text-gray-600">Loading...</div>
      </div>
    );
  }

  // If Firebase is not configured, we show the auth page by default to allow login/register
  // and optionally continue as guest. If the user has chosen guest mode, render the app shell
  // in read‑only mode. Auth flows will be disabled.
  if (!firebaseEnabled) {
    if (!guest) {
      return <AuthPage />;
    }
    return <AppShell />;
  }

  // With Firebase configured, if not logged in we show the auth page.
  if (!user) {
    return <AuthPage />;
  }

  // When logged in but waiting for admin approval, show pending page
  if (profile && profile.status !== "approved") {
    return <PendingApprovalPage />;
  }

  // Logged in and approved: render app
  return <AppShell />;
}

export default function App() {
  return (
    <AuthProvider>
      <Toaster />
      <AppContent />
    </AuthProvider>
  );
}
