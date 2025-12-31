
import React, { useState, useEffect } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { localAuth } from "@/services/localAuth";

const Settings = () => {
    const [user, setUser] = useState<any>({ name: "", email: "" });

    useEffect(() => {
        const fetchUser = async () => {
            const { data } = await localAuth.getCurrentUser();
            if (data?.user) {
                setUser({
                    name: data.user.full_name || "User",
                    email: data.user.email || ""
                });
            }
        };
        fetchUser();
    }, []);

    const handleUpdateProfile = (e: React.FormEvent) => {
        e.preventDefault();
        toast.success("Profile updated successfully");
    };

    const handleChangePassword = (e: React.FormEvent) => {
        e.preventDefault();
        toast.success("Password changed successfully");
    }

    return (
        <div className="min-h-screen flex flex-col bg-slate-50">
            <Header />
            <div className="container py-8 px-4 flex-1 max-w-4xl">
                <h1 className="text-3xl font-bold mb-6 text-slate-800">Account Settings</h1>

                <Tabs defaultValue="profile">
                    <TabsList className="mb-4">
                        <TabsTrigger value="profile">Profile</TabsTrigger>
                        <TabsTrigger value="security">Security</TabsTrigger>
                        <TabsTrigger value="notifications">Notifications</TabsTrigger>
                    </TabsList>

                    <TabsContent value="profile">
                        <Card>
                            <CardHeader>
                                <CardTitle>Personal Information</CardTitle>
                                <CardDescription>Update your personal details.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={handleUpdateProfile} className="space-y-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="name">Full Name</Label>
                                        <Input
                                            id="name"
                                            value={user.name}
                                            onChange={(e) => setUser({ ...user, name: e.target.value })}
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="email">Email</Label>
                                        <Input id="email" value={user.email} disabled />
                                    </div>
                                    <Button type="submit">Save Changes</Button>
                                </form>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="security">
                        <Card>
                            <CardHeader>
                                <CardTitle>Change Password</CardTitle>
                                <CardDescription>Ensure your account is using a long, random password to stay secure.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={handleChangePassword} className="space-y-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="current">Current Password</Label>
                                        <Input id="current" type="password" />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="new">New Password</Label>
                                        <Input id="new" type="password" />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="confirm">Confirm Password</Label>
                                        <Input id="confirm" type="password" />
                                    </div>
                                    <Button type="submit">Change Password</Button>
                                </form>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="notifications">
                        <Card>
                            <CardHeader>
                                <CardTitle>Notifications</CardTitle>
                                <CardDescription>Manage how you receive notifications.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div className="space-y-0.5">
                                            <Label>Email Notifications</Label>
                                            <p className="text-sm text-muted-foreground">Receive emails about new bids and approvals.</p>
                                        </div>
                                        <Button variant="outline" size="sm">Enabled</Button>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div className="space-y-0.5">
                                            <Label>System Alerts</Label>
                                            <p className="text-sm text-muted-foreground">Receive in-app alerts for critical updates.</p>
                                        </div>
                                        <Button variant="outline" size="sm">Enabled</Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
            <Footer />
        </div>
    );
};

export default Settings;
