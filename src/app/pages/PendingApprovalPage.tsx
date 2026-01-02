import { Button } from "@/app/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/app/components/ui/card";
import { useAuth } from "@/app/providers/AuthProvider";

export default function PendingApprovalPage() {
  const { profile, logout } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <Card>
          <CardHeader>
            <CardTitle>Menunggu Persetujuan Admin</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-gray-600">
              Halo <b>{profile?.displayName ?? "User"}</b>, akun kamu masih
              berstatus <b>{profile?.status ?? "pending"}</b>. Silakan tunggu
              admin menyetujui pendaftaran kamu.
            </p>
            <p className="text-xs text-gray-500">
              Setelah disetujui, kamu bisa login seperti biasa.
            </p>
            <Button variant="outline" className="w-full" onClick={logout}>
              Logout
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
