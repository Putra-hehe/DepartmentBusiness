import * as React from "react";
import { toast } from "sonner";

import { Card, CardContent, CardHeader, CardTitle } from "@/app/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/app/components/ui/tabs";
import { Label } from "@/app/components/ui/label";
import { Input } from "@/app/components/ui/input";
import { Button } from "@/app/components/ui/button";
import { useAuth } from "@/app/providers/AuthProvider";

export default function AuthPage() {
  const { firebaseEnabled, login, register, continueAsGuest } = useAuth();
  const [tab, setTab] = React.useState<"login" | "register">("login");

  // Login
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [loadingLogin, setLoadingLogin] = React.useState(false);

  // Register
  const [name, setName] = React.useState("");
  const [regEmail, setRegEmail] = React.useState("");
  const [regPassword, setRegPassword] = React.useState("");
  const [regPassword2, setRegPassword2] = React.useState("");
  const [loadingRegister, setLoadingRegister] = React.useState(false);

  const canUseFirebase = firebaseEnabled;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canUseFirebase) {
      toast.error("Firebase belum dikonfigurasi. Isi .env dulu.");
      return;
    }
    setLoadingLogin(true);
    try {
      await login(email, password);
      toast.success("Login berhasil");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Login gagal");
    } finally {
      setLoadingLogin(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canUseFirebase) {
      toast.error("Firebase belum dikonfigurasi. Isi .env dulu.");
      return;
    }
    if (!name.trim()) {
      toast.error("Nama wajib diisi");
      return;
    }
    if (regPassword.length < 6) {
      toast.error("Password minimal 6 karakter");
      return;
    }
    if (regPassword !== regPassword2) {
      toast.error("Konfirmasi password tidak sama");
      return;
    }
    setLoadingRegister(true);
    try {
      await register({ name, email: regEmail, password: regPassword });
      toast.success(
        "Registrasi berhasil. Akun kamu menunggu persetujuan admin sebelum bisa login.",
      );
      setTab("login");
      setName("");
      setRegEmail("");
      setRegPassword("");
      setRegPassword2("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Registrasi gagal");
    } finally {
      setLoadingRegister(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <Card>
          <CardHeader>
            <CardTitle>Enterprise ERP</CardTitle>
            {!canUseFirebase && (
              <p className="text-sm text-orange-700 mt-2">
                Firebase belum dikonfigurasi. Isi file <code>.env</code> (lihat
                <code>.env.example</code>) agar login & register bisa berjalan.
              </p>
            )}
          </CardHeader>
          <CardContent>
            <Tabs value={tab} onValueChange={(v) => setTab(v as any)}>
              <TabsList className="w-full">
                <TabsTrigger value="login">Login</TabsTrigger>
                <TabsTrigger value="register">Register</TabsTrigger>
              </TabsList>

              <TabsContent value="login" className="mt-4">
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <Input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      autoComplete="email"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Password</Label>
                    <Input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="********"
                      autoComplete="current-password"
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full bg-blue-600 hover:bg-blue-700"
                    disabled={loadingLogin}
                  >
                    {loadingLogin ? "Signing in..." : "Login"}
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="register" className="mt-4">
                <form onSubmit={handleRegister} className="space-y-4">
                  <div className="space-y-2">
                    <Label>Nama</Label>
                    <Input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Nama lengkap"
                      autoComplete="name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <Input
                      type="email"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="you@company.com"
                      autoComplete="email"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Password</Label>
                    <Input
                      type="password"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="minimal 6 karakter"
                      autoComplete="new-password"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Konfirmasi Password</Label>
                    <Input
                      type="password"
                      value={regPassword2}
                      onChange={(e) => setRegPassword2(e.target.value)}
                      placeholder="ulang password"
                      autoComplete="new-password"
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full bg-blue-600 hover:bg-blue-700"
                    disabled={loadingRegister}
                  >
                    {loadingRegister ? "Creating account..." : "Register"}
                  </Button>

                  <p className="text-xs text-gray-500">
                    Setelah register, akun akan berstatus <b>pending</b> dan
                    harus disetujui admin sebelum bisa login.
                  </p>
                </form>
              </TabsContent>
            </Tabs>

            {/* Guest/demo mode: allow exploring the app without logging in */}
            <div className="mt-6 flex flex-col items-center space-y-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => continueAsGuest()}
              >
                Lanjutkan sebagai tamu
              </Button>
              <p className="text-xs text-gray-500 text-center max-w-sm">
                Mode tamu memungkinkan kamu menjelajahi UI aplikasi tanpa login. Semua fitur
                bersifat <em>read‑only</em> hingga konfigurasi Firebase diisi.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
