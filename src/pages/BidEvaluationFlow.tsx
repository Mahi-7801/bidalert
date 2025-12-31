import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { ArrowRight, CheckCircle, XCircle, Clock, AlertCircle, BookOpen } from "lucide-react";
import Header from "@/components/layout/Header";

// Simplified Flow Visualization Component
const FlowStep = ({ title, status, isActive, isLast }: { title: string; status: string; isActive: boolean; isLast?: boolean }) => {
    const getStatusColor = (s: string) => {
        switch (s.toLowerCase()) {
            case 'completed': return 'bg-green-100 text-green-700 border-green-200';
            case 'approved': return 'bg-green-100 text-green-700 border-green-200';
            case 'qualified': return 'bg-green-100 text-green-700 border-green-200';
            case 'rejected': return 'bg-red-100 text-red-700 border-red-200';
            case 'not qualified': return 'bg-red-100 text-red-700 border-red-200';
            case 'pending': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
            case 'recommended': return 'bg-blue-100 text-blue-700 border-blue-200';
            default: return 'bg-gray-100 text-gray-700 border-gray-200';
        }
    };

    return (
        <div className="flex items-center">
            <div className={`flex flex-col items-center justify-center w-40 p-3 border rounded-lg ${isActive ? 'ring-2 ring-primary ring-offset-2' : ''} ${getStatusColor(status)}`}>
                <span className="text-xs uppercase font-bold tracking-wider mb-1">{title}</span>
                <span className="font-semibold text-sm text-center">{status || 'Pending'}</span>
            </div>
            {!isLast && <ArrowRight className="mx-2 text-gray-400" />}
        </div>
    );
};

interface EvaluationFlow {
    id: string;
    bidder_name: string;
    offer_details: any;
    evaluation_score: number;
    approval_status: string;
    qualification_status: string;
    created_at: string;
}

const BidEvaluationFlow = () => {
    const [flows, setFlows] = useState<EvaluationFlow[]>([]);
    const [loading, setLoading] = useState(true);
    const [newBidder, setNewBidder] = useState("");
    const [newOfferDetails, setNewOfferDetails] = useState("");

    const [activeFlow, setActiveFlow] = useState<EvaluationFlow | null>(null);
    const [userRole, setUserRole] = useState<'admin' | 'officer' | 'user' | null>(null);
    const [auditLogs, setAuditLogs] = useState<any[]>([]);
    const [showAudit, setShowAudit] = useState(false);

    // Fetch flows
    const fetchFlows = async () => {
        try {
            // Get current user info from localStorage
            const userEmail = localStorage.getItem("userEmail") || "";
            const userId = localStorage.getItem("userId") || "";
            const role = localStorage.getItem("userRole") || "user";

            // Build query params with user info for role-based filtering
            const params = new URLSearchParams({
                user_id: userId,
                user_role: role
            });

            const response = await fetch(`http://localhost:8011/api/bid-evaluation-flow?${params}`);
            const data = await response.json();
            if (data.success) {
                setFlows(data.flows);
            }
        } catch (error) {
            console.error('Failed to fetch flows:', error);
            toast.error('Failed to load evaluation flows');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFlows();
        const role = localStorage.getItem("userRole") as 'admin' | 'officer' | 'user' | null;
        setUserRole(role);
    }, []);

    const fetchAuditLogs = async (flowId: string) => {
        try {
            const response = await fetch(`http://localhost:8011/api/audit-logs/${flowId}`);
            const data = await response.json();
            if (data.success) {
                setAuditLogs(data.logs);
                setShowAudit(true);
            }
        } catch (error) {
            toast.error('Failed to load audit logs');
        }
    };

    // Create new flow
    const handleCreateFlow = async () => {
        if (!newBidder.trim()) {
            toast.error('Bidder name is required');
            return;
        }

        try {
            // Get current user info from localStorage
            const userEmail = localStorage.getItem("userEmail") || "";
            const userId = localStorage.getItem("userId") || "";

            if (!userId || !userEmail) {
                toast.error('User not logged in. Please login first.');
                return;
            }

            const response = await fetch('http://localhost:8011/api/bid-evaluation-flow', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    bidder_name: newBidder,
                    offer_details: { description: newOfferDetails },
                    evaluation_score: 0,
                    user_id: userId,      // ✅ CRITICAL: Pass user_id
                    user_email: userEmail  // ✅ CRITICAL: Pass user_email
                })
            });

            const data = await response.json();
            if (data.success) {
                toast.success('Evaluation submitted successfully');
                setNewBidder("");
                setNewOfferDetails("");
                fetchFlows();
            } else {
                toast.error(data.detail || 'Failed to submit evaluation');
            }
        } catch (error) {
            console.error('Submit error:', error);
            toast.error('Failed to submit evaluation');
        }
    };

    // Update Score
    const handleUpdateScore = async (id: string, score: number) => {
        try {
            const response = await fetch(`http://localhost:8011/api/bid-evaluation-flow/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ evaluation_score: score })
            });
            if (response.ok) {
                toast.success('Score updated');
                fetchFlows();
                if (activeFlow?.id === id) setActiveFlow(prev => prev ? { ...prev, evaluation_score: score } : null);
            }
        } catch (error) {
            toast.error('Failed to update score');
        }
    };

    // Update Status
    const handleUpdateStatus = async (id: string, field: 'approval_status' | 'qualification_status', status: string) => {
        try {
            const response = await fetch(`http://localhost:8011/api/bid-evaluation-flow/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ [field]: status })
            });
            if (response.ok) {
                toast.success('Status updated');
                fetchFlows();
                if (activeFlow?.id === id) setActiveFlow(prev => prev ? { ...prev, [field]: status } : null);
            }
        } catch (error) {
            toast.error('Failed to update status');
        }
    };

    return (
        <div className="flex flex-col min-h-screen bg-muted/20">
            <Header />
            <div className="container py-8 px-4 mx-auto max-w-6xl">
                <div className="mb-8 flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-primary">Bid Evaluation & Qualification Workflow</h1>
                        <div className="text-muted-foreground mt-2">
                            Role: <Badge variant="outline" className="text-sm uppercase mr-2">{userRole || 'Guest'}</Badge>
                            Simplified documentation flow
                        </div>
                    </div>
                </div>

                {/* Step 1: Offer Submission - Available to All (or restrict if needed) */}
                <Card className="mb-8 border-l-4 border-l-blue-500 shadow-sm">
                    <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-blue-700 text-sm">1</span>
                            Offer Submission
                        </CardTitle>
                        <CardDescription>Enter basic information to start a new evaluation flow</CardDescription>
                    </CardHeader>
                    <CardContent className="grid gap-4 md:grid-cols-2">
                        <div className="grid gap-2">
                            <Label htmlFor="bidder">Bidder Name</Label>
                            <Input
                                id="bidder"
                                placeholder="Enter bidder name..."
                                value={newBidder}
                                onChange={(e) => setNewBidder(e.target.value)}
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="details">Offer Details (Optional)</Label>
                            <Input
                                id="details"
                                placeholder="Brief description of the offer..."
                                value={newOfferDetails}
                                onChange={(e) => setNewOfferDetails(e.target.value)}
                            />
                        </div>
                    </CardContent>
                    <CardFooter>
                        <Button onClick={handleCreateFlow} disabled={!newBidder} className="bg-blue-600 hover:bg-blue-700">
                            Submit Offer
                        </Button>
                    </CardFooter>
                </Card>

                {/* List of Active Flows */}
                <div className="grid gap-6">
                    <h2 className="text-xl font-semibold px-1">Active Evaluations</h2>

                    {loading ? (
                        <div className="text-center py-10 text-muted-foreground">Loading flows...</div>
                    ) : flows.length === 0 ? (
                        <div className="text-center py-10 border rounded-lg bg-background text-muted-foreground">
                            No active evaluation flows found. Submit a new offer above.
                        </div>
                    ) : (
                        flows.map((flow) => (
                            <Card key={flow.id} className="overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                                <div className="p-6">
                                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                                        <div>
                                            <h3 className="text-lg font-bold flex items-center gap-2">
                                                {flow.bidder_name}
                                                {flow.approval_status === 'Approved' && (
                                                    <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                                                        <CheckCircle className="w-3 h-3 mr-1" /> Admin Approved
                                                    </Badge>
                                                )}
                                            </h3>
                                            <p className="text-sm text-muted-foreground">
                                                {flow.offer_details?.description || 'No additional details'}
                                            </p>
                                            <div className="flex items-center gap-3 mt-1">
                                                <p className="text-xs text-muted-foreground">ID: {flow.id.slice(0, 8)}...</p>
                                                <Button
                                                    variant="link"
                                                    size="sm"
                                                    className="h-auto p-0 text-xs text-blue-600"
                                                    onClick={() => fetchAuditLogs(flow.id)}
                                                >
                                                    View Audit Trail
                                                </Button>
                                            </div>
                                        </div>

                                        {/* Visual Flow */}
                                        <div className="flex overflow-x-auto pb-2 max-w-full">
                                            <FlowStep title="Offer" status="Submitted" isActive={true} />
                                            {/* Hide score from regular users */}
                                            <FlowStep
                                                title="Evaluation"
                                                status={
                                                    userRole === 'user'
                                                        ? (flow.evaluation_score !== null && flow.evaluation_score > 0 ? 'Completed' : 'Pending')
                                                        : (flow.evaluation_score > 0 ? `${flow.evaluation_score}/100` : 'Pending')
                                                }
                                                isActive={flow.evaluation_score > 0}
                                            />
                                            <FlowStep title="Approval" status={flow.approval_status} isActive={flow.approval_status !== 'Pending'} />
                                            <FlowStep title="Qualification" status={flow.qualification_status} isActive={flow.qualification_status !== 'Pending'} isLast={true} />
                                        </div>
                                    </div>

                                    <div className="grid gap-6 md:grid-cols-3 bg-slate-50 p-4 rounded-lg border">
                                        {/* Evaluation Section - Only visible to Admin/Officer */}
                                        {(userRole === 'admin' || userRole === 'officer') && (
                                            <div className="space-y-3">
                                                <div className="flex items-center gap-2 font-medium text-sm text-slate-700">
                                                    <span className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-xs">2</span>
                                                    Evaluation Score
                                                </div>
                                                <div className="flex gap-2">
                                                    <Input
                                                        type="number"
                                                        placeholder="Score (0-100)"
                                                        className="h-9"
                                                        defaultValue={flow.evaluation_score}
                                                        onBlur={(e) => handleUpdateScore(flow.id, parseFloat(e.target.value))}
                                                    />
                                                </div>
                                            </div>
                                        )}

                                        {/* Approval Section */}
                                        <div className="space-y-3">
                                            <div className="flex items-center gap-2 font-medium text-sm text-slate-700">
                                                <span className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-xs">3</span>
                                                Approval Status
                                            </div>
                                            <div className="flex gap-2">
                                                {userRole === 'admin' ? (
                                                    <>
                                                        <Button
                                                            size="sm"
                                                            variant={flow.approval_status === 'Approved' ? 'default' : 'outline'}
                                                            className={flow.approval_status === 'Approved' ? 'bg-green-600 hover:bg-green-700' : ''}
                                                            onClick={() => handleUpdateStatus(flow.id, 'approval_status', 'Approved')}
                                                        >
                                                            Approve
                                                        </Button>
                                                        <Button
                                                            size="sm"
                                                            variant={flow.approval_status === 'Rejected' ? 'destructive' : 'outline'}
                                                            onClick={() => handleUpdateStatus(flow.id, 'approval_status', 'Rejected')}
                                                        >
                                                            Reject
                                                        </Button>
                                                    </>
                                                ) : userRole === 'officer' ? (
                                                    <>
                                                        <Button
                                                            size="sm"
                                                            variant={flow.approval_status === 'Recommended' ? 'default' : 'outline'}
                                                            disabled={flow.approval_status === 'Approved' || flow.approval_status === 'Recommended'}
                                                            className={flow.approval_status === 'Recommended' ? 'bg-blue-600 hover:bg-blue-700' : ''}
                                                            onClick={() => handleUpdateStatus(flow.id, 'approval_status', 'Recommended')}
                                                        >
                                                            {flow.approval_status === 'Recommended' ? 'Sent to Admin' : flow.approval_status === 'Approved' ? 'Approved' : 'Send to Admin'}
                                                        </Button>
                                                    </>
                                                ) : (
                                                    <div className="text-xs text-muted-foreground italic py-2">
                                                        Authorization required
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Qualification Section */}
                                        <div className="space-y-3">
                                            <div className="flex items-center gap-2 font-medium text-sm text-slate-700">
                                                <span className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-xs">4</span>
                                                Qualification Check
                                            </div>
                                            <div className="flex gap-2">
                                                <Button
                                                    size="sm"
                                                    disabled={flow.approval_status !== 'Approved'}
                                                    variant={flow.qualification_status === 'Qualified' ? 'default' : 'outline'}
                                                    className={flow.qualification_status === 'Qualified' ? 'bg-blue-600 hover:bg-blue-700' : ''}
                                                    onClick={() => handleUpdateStatus(flow.id, 'qualification_status', 'Qualified')}
                                                >
                                                    Qualify
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    disabled={flow.approval_status !== 'Approved'}
                                                    variant={flow.qualification_status === 'Not Qualified' ? 'destructive' : 'outline'}
                                                    onClick={() => handleUpdateStatus(flow.id, 'qualification_status', 'Not Qualified')}
                                                >
                                                    Disqualify
                                                </Button>
                                            </div>
                                            {flow.approval_status !== 'Approved' && (
                                                <p className="text-xs text-muted-foreground flex items-center gap-1">
                                                    <AlertCircle className="w-3 h-3" /> Pending approval
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Inline Audit Trail Viewer */}
                                    {showAudit && auditLogs.length > 0 && auditLogs[0].document_id === flow.id && (
                                        <div className="mt-4 border-t pt-4">
                                            <div className="flex justify-between items-center mb-2">
                                                <h4 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                                                    <Clock className="w-4 h-4" /> Audit Trail
                                                </h4>
                                                <Button variant="ghost" size="sm" onClick={() => setShowAudit(false)} className="h-6 text-xs">
                                                    Close
                                                </Button>
                                            </div>
                                            <div className="bg-slate-50 rounded p-3 text-xs space-y-2 max-h-40 overflow-y-auto">
                                                {auditLogs.map((log) => (
                                                    <div key={log.id} className="flex justify-between border-b border-slate-200 pb-1 last:border-0">
                                                        <div>
                                                            <span className="font-semibold text-slate-800">{log.action_type?.replace(/_/g, ' ')}</span>
                                                            <span className="text-slate-500 mx-2">•</span>
                                                            <span className="text-slate-500">{new Date(log.created_at).toLocaleString()}</span>
                                                        </div>
                                                        <div className="text-slate-600">
                                                            {log.details && typeof log.details === 'object' ? JSON.stringify(log.details).slice(0, 50) + (JSON.stringify(log.details).length > 50 ? '...' : '') : 'No details'}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </Card>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default BidEvaluationFlow;
