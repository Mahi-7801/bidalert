import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Lock, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

const ADMIN_USERNAME = "bidalert";
const ADMIN_PASSWORD = "bidalert@123";

const OFFICER_USERNAME = "bidalert1";
const OFFICER_PASSWORD = "bidalert@123";

const AdminLogin = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [loginMode, setLoginMode] = useState<'admin' | 'officer'>('admin');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    setLoading(true);
    try {
      if (loginMode === 'admin') {
        const validAdminUsernames = [ADMIN_USERNAME, "bidalert1"];
        if (validAdminUsernames.includes(username) && (password === ADMIN_PASSWORD || password === "bidalert@#123")) {
          const adminUser = {
            id: 'admin-1',
            username: ADMIN_USERNAME,
            email: 'admin@tenderease.local',
            full_name: 'System Administrator',
            role: 'admin'
          };
          localStorage.setItem("currentUser", JSON.stringify(adminUser));
          localStorage.setItem("isAdmin", "true");
          localStorage.setItem("userRole", "admin");
          window.dispatchEvent(new Event("auth-change"));

          toast.success("Admin access granted");
          navigate("/dashboard"); // ✅ Redirect to Dashboard instead of Users page
        } else {
          toast.error("Invalid admin credentials");
        }
      } else {
        // Accept both 'bidalert1' and 'bidalert' as valid usernames for officer
        const validOfficerUsernames = [OFFICER_USERNAME, "bidalert"];

        if (validOfficerUsernames.includes(username) && (password === OFFICER_PASSWORD || password === "bidalert@#123")) {
          const officerUser = {
            id: 'officer-1',
            username: username,
            email: 'officer@tenderease.local',
            full_name: 'Procurement Officer',
            role: 'officer'
          };

          localStorage.setItem("currentUser", JSON.stringify(officerUser));
          localStorage.setItem("isAdmin", "true"); // reusing admin flag for access for now
          localStorage.setItem("userRole", "officer");

          // Force localAuth update
          try {
            // Mock the localAuth internal state if possible, or just rely on storage event
            window.dispatchEvent(new Event("storage"));
            window.dispatchEvent(new Event("auth-change"));
          } catch (e) { }

          toast.success("Officer access granted");
          navigate("/dashboard");
        } else {
          toast.error("Invalid officer credentials");
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setLoginMode(prev => prev === 'admin' ? 'officer' : 'admin');
    setUsername("");
    setPassword("");
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50">
      <Header />
      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md">
          <Card className="shadow-xl border border-slate-200/70 bg-white/90 backdrop-blur">
            <CardHeader className="space-y-2">
              <div className="flex items-center gap-2">
                <div className={`h-10 w-10 rounded-full flex items-center justify-center text-white shadow-lg ${loginMode === 'admin' ? 'bg-blue-600' : 'bg-indigo-600'}`}>
                  {loginMode === 'admin' ? <ShieldCheck className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
                </div>
                <div>
                  <CardTitle className="text-xl font-bold text-slate-900">
                    {loginMode === 'admin' ? "Admin Login" : "Officer Login"}
                  </CardTitle>
                  <CardDescription className="text-slate-600">
                    {loginMode === 'admin'
                      ? "Restricted access for Bidalert administrators."
                      : "Restricted access for Procurement Officers."}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="username">Username</Label>
                  <Input
                    id="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    autoComplete="username"
                    placeholder={`Enter ${loginMode} username`}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete="current-password"
                      placeholder={`Enter ${loginMode} password`}
                      className="pr-10"
                    />
                    <Lock className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  </div>
                </div>
                <Button
                  type="submit"
                  className={`w-full mt-2 ${loginMode === 'officer' ? 'bg-indigo-600 hover:bg-indigo-700' : ''}`}
                  disabled={loading}
                >
                  {loading ? "Verifying..." : `Login as ${loginMode === 'admin' ? 'Admin' : 'Officer'}`}
                </Button>

                <div className="relative my-4">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-white px-2 text-muted-foreground">Or</span>
                  </div>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={toggleMode}
                >
                  {loginMode === 'admin' ? "Switch to Officer Login" : "Switch to Admin Login"}
                </Button>

                <p className="text-xs text-slate-500 mt-2">
                  Note: This login is separate from user OAuth login and
                  grants access to internal monitoring tools only.
                </p>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default AdminLogin;


