
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Lock, Mail, User } from "lucide-react";
import { toast } from "sonner";
import { localAuth } from "@/services/localAuth";

const Login = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    // Login State
    const [loginEmail, setLoginEmail] = useState("");
    const [loginPassword, setLoginPassword] = useState("");

    // Register State
    const [registerEmail, setRegisterEmail] = useState("");
    const [registerPassword, setRegisterPassword] = useState("");
    const [registerName, setRegisterName] = useState("");

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (loading) return;

        setLoading(true);
        try {
            const { data, error } = await localAuth.signIn(loginEmail, loginPassword);

            if (error) {
                toast.error(error.message);
            } else {
                toast.success("Welcome back!");
                navigate("/dashboard");
            }
        } catch (err) {
            toast.error("An unexpected error occurred");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        if (loading) return;

        if (registerPassword.length < 6) {
            toast.error("Password must be at least 6 characters");
            return;
        }

        setLoading(true);
        try {
            const { data, error } = await localAuth.register(registerEmail, registerPassword, registerName);

            if (error) {
                toast.error(error.message);
            } else {
                toast.success("Account created successfully!");
                navigate("/dashboard");
            }
        } catch (err) {
            toast.error("An unexpected error occurred");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50">
            <Header />
            <main className="flex-1 flex items-center justify-center px-4 py-8">
                <div className="w-full max-w-md">
                    <Card className="shadow-xl border border-slate-200/70 bg-white/90 backdrop-blur">
                        <CardHeader className="space-y-1 text-center">
                            <CardTitle className="text-2xl font-bold text-slate-900">
                                Welcome to BidAnalyzer
                            </CardTitle>
                            <CardDescription className="text-slate-600">
                                Sign in to manage your tenders and documents
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Tabs defaultValue="login" className="w-full">
                                <TabsList className="grid w-full grid-cols-2 mb-4">
                                    <TabsTrigger value="login">Login</TabsTrigger>
                                    <TabsTrigger value="register">Sign Up</TabsTrigger>
                                </TabsList>

                                <TabsContent value="login">
                                    <form onSubmit={handleLogin} className="space-y-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="email">Email</Label>
                                            <div className="relative">
                                                <Input
                                                    id="email"
                                                    type="email"
                                                    value={loginEmail}
                                                    onChange={(e) => setLoginEmail(e.target.value)}
                                                    placeholder="name@example.com"
                                                    className="pl-10"
                                                    required
                                                />
                                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="password">Password</Label>
                                            <div className="relative">
                                                <Input
                                                    id="password"
                                                    type="password"
                                                    value={loginPassword}
                                                    onChange={(e) => setLoginPassword(e.target.value)}
                                                    placeholder="Enter your password"
                                                    className="pl-10"
                                                    required
                                                />
                                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                            </div>
                                        </div>
                                        <Button type="submit" className="w-full" disabled={loading}>
                                            {loading ? "Signing in..." : "Sign In"}
                                        </Button>
                                    </form>
                                </TabsContent>

                                <TabsContent value="register">
                                    <form onSubmit={handleRegister} className="space-y-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="name">Full Name</Label>
                                            <div className="relative">
                                                <Input
                                                    id="name"
                                                    type="text"
                                                    value={registerName}
                                                    onChange={(e) => setRegisterName(e.target.value)}
                                                    placeholder="John Doe"
                                                    className="pl-10"
                                                    required
                                                />
                                                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="register-email">Email</Label>
                                            <div className="relative">
                                                <Input
                                                    id="register-email"
                                                    type="email"
                                                    value={registerEmail}
                                                    onChange={(e) => setRegisterEmail(e.target.value)}
                                                    placeholder="name@example.com"
                                                    className="pl-10"
                                                    required
                                                />
                                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="register-password">Password</Label>
                                            <div className="relative">
                                                <Input
                                                    id="register-password"
                                                    type="password"
                                                    value={registerPassword}
                                                    onChange={(e) => setRegisterPassword(e.target.value)}
                                                    placeholder="Create a password"
                                                    className="pl-10"
                                                    required
                                                />
                                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                            </div>
                                        </div>
                                        <Button type="submit" className="w-full bg-green-600 hover:bg-green-700" disabled={loading}>
                                            {loading ? "Creating account..." : "Create Account"}
                                        </Button>
                                    </form>
                                </TabsContent>
                            </Tabs>
                        </CardContent>
                        <CardFooter className="flex flex-col space-y-2 border-t pt-4">
                            <p className="text-xs text-center text-slate-500">
                                By clicking continue, you agree to our Terms of Service and Privacy Policy.
                            </p>
                        </CardFooter>
                    </Card>
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default Login;
