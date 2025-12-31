import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { Shield, Clock, User, FileText, Activity, Filter, CheckCircle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { insforge, insforgeAdmin } from "@/lib/insforge";
import localDB from "@/services/localDB";
import { toast } from "sonner";

interface AuditLog {
  id: string;
  user_id: string;
  action: string;
  action_type?: string;
  document_id?: string | null;
  details?: any;
  changes?: any; // For backward compatibility
  entity_type?: string | null; // For backward compatibility
  entity_id?: string | null; // For backward compatibility
  timestamp?: string;
  created_at?: string;
}

const Audit = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [filteredLogs, setFilteredLogs] = useState<AuditLog[]>([]);
  const [filterAction, setFilterAction] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [pendingApprovals, setPendingApprovals] = useState<any[]>([]);
  const [financialBids, setFinancialBids] = useState<any[]>([]);

  useEffect(() => {
    const checkAuth = async () => {
      // Check for Admin or Officer access
      const isAdmin = localStorage.getItem("isAdmin") === "true";
      let userRole = localStorage.getItem("userRole");

      // Fallback: Check currentUser object if userRole is missing
      if (!userRole) {
        try {
          const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
          userRole = currentUser.role || null;
        } catch (e) { /* ignore */ }
      }

      if (!isAdmin && userRole !== 'officer') {
        toast.error(t('audit.accessDenied'));
        navigate("/");
        return;
      }

      try {
        const { data, error } = await insforge.auth.getCurrentUser();
        // Allow access if admin or officer
        if (!isAdmin && userRole !== 'officer') {
          navigate('/');
        }
      } catch (err) {
        if (!isAdmin && userRole !== 'officer') navigate('/');
      }
    };
    checkAuth();
    loadAuditLogs();
    loadPendingApprovals();
    loadFinancialBids();
  }, [navigate]);

  useEffect(() => {
    filterLogs();
  }, [logs, filterAction, searchTerm]);

  const loadPendingApprovals = async () => {
    // Load pending approvals (Admin sees all, Officers see theirs)
    const isAdmin = localStorage.getItem("isAdmin") === "true";
    let userRole = localStorage.getItem("userRole");

    // Fallback: Check currentUser object
    if (!userRole) {
      try {
        const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
        userRole = currentUser.role || null;
      } catch (e) { /* ignore */ }
    }

    const { data: userData } = await insforge.auth.getCurrentUser();
    const currentUserId = userData?.user?.id;

    if (!isAdmin && userRole !== 'officer') return;

    try {
      const url = isAdmin
        ? "http://localhost:8011/api/pending-approvals"
        : `http://localhost:8011/api/pending-approvals?submitted_by=${currentUserId}`;

      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        setPendingApprovals(data.approvals || []);
      }
    } catch (error) {
      console.error("Failed to load pending approvals:", error);
    }
  };

  const loadFinancialBids = async () => {
    try {
      const response = await fetch("http://localhost:8011/api/get-financial-bids");
      if (response.ok) {
        const data = await response.json();
        if (data.bids) {
          // Sort by net_value ascending (L1 to Ln)
          const sortedBids = data.bids.sort((a: any, b: any) => a.net_value - b.net_value);
          setFinancialBids(sortedBids);
        }
      }
    } catch (err) {
      console.error("Failed to load financial bids:", err);
    }
  };

  const loadAuditLogs = async () => {
    try {
      setLoading(true);

      const { data: userData } = await insforge.auth.getCurrentUser();
      const isAdmin = localStorage.getItem("isAdmin") === "true";
      const userRole = localStorage.getItem("userRole");

      if (!isAdmin && userRole !== 'officer' && !userData?.user?.id) {
        toast.error('Please sign in to access audit logs');
        navigate('/');
        return;
      }

      // Fetch real audit logs using localDB
      try {
        // Only Admin sees everything; Officers and Users see ONLY their own records
        const auditLogs = await localDB.getAuditLogs(!isAdmin ? userData?.user?.id : undefined);

        if (auditLogs && auditLogs.length > 0) {
          // Map data
          // Map and filter: Officers should not see Admin Approval logs unless it's for their submission
          const mappedData = auditLogs
            .map((log: any) => ({
              id: log.id,
              user_id: log.user_id,
              action: log.action || log.action_type || '',
              action_type: log.action_type,
              document_id: log.document_id,
              details: log.details || log.changes || {},
              created_at: log.created_at || log.timestamp
            }))
            .filter((log: any) => {
              if (isAdmin) return true;

              const type = (log.action || '').toLowerCase();
              if (type.includes('admin_approval') || type.includes('qualification_approved')) {
                // Only show if this officer was notified or if it's their document
                const notifiedEmail = log.details?.user_notified || log.details?.email;
                return notifiedEmail === userData?.user?.email;
              }
              return true;
            });
          setLogs(mappedData);
        } else {
          setLogs([]);
        }
      } catch (dbError: any) {
        console.error('Database query failed:', dbError);
        toast.error('Could not load audit logs. Please try again later.');
        setLogs([]);
      }
    } catch (error: any) {
      console.error('Error loading audit logs:', error);
      toast.error('Could not load audit logs. Please try again later.');
      setLogs([]);
    } finally {
      setLoading(false);
    }
  };

  const filterLogs = () => {
    let filtered = logs;

    // Filter by action type (check both action and action_type fields)
    if (filterAction !== "all") {
      filtered = filtered.filter(log => {
        const actionStr = (log.action_type || log.action || '').toLowerCase();
        return actionStr === filterAction.toLowerCase() ||
          actionStr.includes(filterAction.toLowerCase());
      });
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(log =>
        log.action?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.action_type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        JSON.stringify(log.details || log.changes || {}).toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredLogs(filtered);
  };

  const getActionName = (action?: string, actionType?: string): string => {
    // Use action_type if available, otherwise parse from action
    const type = (actionType || action || '').toLowerCase().trim();

    const actionNameMap: Record<string, string> = {
      upload: t('audit.actionNames.upload'),
      evaluation: t('audit.actionNames.evaluation'),
      draft: t('audit.actionNames.draft'),
      comparison: t('audit.actionNames.comparison'),
      'document upload': t('audit.actionNames.upload'),
      'bid evaluation': t('audit.actionNames.evaluation'),
      'ai draft': t('audit.actionNames.draft'),
      'document comparison': t('audit.actionNames.comparison'),
      document_upload: t('audit.actionNames.upload'),
      bid_evaluation: t('audit.actionNames.evaluation'),
      admin_approval: 'Admin Approval',
      approval_request: 'Approval Request',
      pdf_generated_auto_save: 'AI Document Auto-Save',
      ai_processing: 'AI Processing',
      document_analysis: 'Document Analysis',
      document_validation: 'Document Validation',
      qualification_approved: 'Qualification Approved',
      qualification_rejected: 'Qualification Rejected',
      QUALIFICATION_APPROVED: 'Qualification Approved',
      QUALIFICATION_REJECTED: 'Qualification Rejected',
      final_vendor_selection: 'Final Selection'
    };

    return actionNameMap[type] || action || actionType || 'Unknown Action';
  };

  const getActionBadge = (action: string, actionType?: string) => {
    // Use action_type if available, otherwise parse from action
    const type = (actionType || action || '').toLowerCase().trim();

    const badgeMap: Record<string, { label: string; color: string }> = {
      upload: { label: t('audit.badges.upload'), color: 'bg-blue-100 text-blue-800' },
      evaluation: { label: t('audit.badges.evaluation'), color: 'bg-green-100 text-green-800' },
      draft: { label: t('audit.badges.draft'), color: 'bg-purple-100 text-purple-800' },
      comparison: { label: t('audit.badges.comparison'), color: 'bg-indigo-100 text-indigo-800' },
      'document upload': { label: t('audit.badges.upload'), color: 'bg-blue-100 text-blue-800' },
      'bid evaluation': { label: t('audit.badges.evaluation'), color: 'bg-green-100 text-green-800' },
      'ai draft': { label: t('audit.badges.draft'), color: 'bg-purple-100 text-purple-800' },
      'document comparison': { label: t('audit.badges.comparison'), color: 'bg-indigo-100 text-indigo-800' },
      document_upload: { label: t('audit.badges.upload'), color: 'bg-blue-100 text-blue-800' },
      bid_evaluation: { label: t('audit.badges.evaluation'), color: 'bg-green-100 text-green-800' },
      admin_approval: { label: 'Approval', color: 'bg-emerald-100 text-emerald-800' },
      approval_request: { label: 'Request', color: 'bg-amber-100 text-amber-800' },
      pdf_generated_auto_save: { label: t('audit.badges.aiProcess'), color: 'bg-purple-100 text-purple-800' },
      ai_processing: { label: t('audit.badges.aiProcess'), color: 'bg-purple-100 text-purple-800' },
      document_analysis: { label: t('audit.badges.analysis'), color: 'bg-orange-100 text-orange-800' },
      document_validation: { label: t('audit.badges.validation'), color: 'bg-teal-100 text-teal-800' },
      qualification_approved: { label: 'Approved', color: 'bg-green-100 text-green-700' },
      qualification_rejected: { label: 'Rejected', color: 'bg-red-100 text-red-700' },
      QUALIFICATION_APPROVED: { label: 'Approved', color: 'bg-green-100 text-green-700' },
      QUALIFICATION_REJECTED: { label: 'Rejected', color: 'bg-red-100 text-red-700' },
    };

    const badge = badgeMap[type] || { label: action || 'Unknown', color: 'bg-gray-100 text-gray-800' };
    return <Badge className={badge.color}>{badge.label}</Badge>;
  };

  const formatKey = (key: string): string => {
    return key
      .replace(/_/g, ' ')
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, (str) => str.toUpperCase())
      .trim();
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatValue = (key: string, value: any): string => {
    if (value === null || value === undefined) return 'N/A';

    // Format file size
    if (key.toLowerCase().includes('size') && typeof value === 'number') {
      return formatFileSize(value);
    }

    // Format ISO dates
    if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(value)) {
      try {
        const date = new Date(value);
        return date.toLocaleString('en-IN', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });
      } catch (e) {
        return value;
      }
    }

    if (typeof value === 'object') return JSON.stringify(value);

    return String(value);
  };

  const formatTimestamp = (timestamp: string) => {
    try {
      const date = new Date(timestamp);
      return {
        date: date.toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'long',
          year: 'numeric'
        }),
        time: date.toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit'
        })
      };
    } catch (error) {
      return {
        date: 'N/A',
        time: 'N/A'
      };
    }
  };

  const handleSubmitForApproval = async (log: AuditLog) => {
    // Officer submits for admin approval
    // ✅ FIX: Automatically get user email from audit log instead of prompting

    try {
      // First, try to get user info from the audit log's user_id
      let userEmail = "";
      let userName = "";

      if (log.user_id) {
        // Fetch user details from backend using user_id
        try {
          const userResponse = await fetch(`http://localhost:8011/api/users/${log.user_id}`);
          if (userResponse.ok) {
            const userData = await userResponse.json();
            userEmail = userData.email || "";
            userName = userData.full_name || userData.name || "";
          }
        } catch (err) {
          console.error("Failed to fetch user details:", err);
        }
      }

      // If we couldn't get email from user_id, check if it's in the log details
      if (!userEmail && log.details) {
        userEmail = log.details.user_email || log.details.email || "";
        userName = log.details.user_name || log.details.name || "";
      }

      // Only prompt if we still don't have the email (fallback)
      if (!userEmail) {
        userEmail = window.prompt(t('audit.emailPrompt'), "user@example.com") || "";
        if (!userEmail) {
          toast.error("User email is required for approval");
          return;
        }

        userName = window.prompt("Enter user's name:", "Valued User") || "";
        if (!userName) {
          toast.error("User name is required for approval");
          return;
        }
      }

      const { data: userData } = await insforge.auth.getCurrentUser();
      const officerName = localStorage.getItem("userName") || "Officer";
      const officerId = userData?.user?.id || localStorage.getItem("userId") || "unknown";

      const response = await fetch("http://localhost:8011/api/submit-for-approval", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          document_id: log.document_id,
          audit_log_id: log.id,
          submitted_by: officerId,
          submitted_by_name: officerName,
          user_email: userEmail,
          user_name: userName,
          action_type: getActionName(log.action, log.action_type),
          details: log.details && typeof log.details === 'object'
            ? log.details
            : { raw_info: String(log.details || 'Action details') }
        })
      });

      if (response.ok) {
        toast.success(`Submitted for admin approval! User: ${userEmail}`);
        loadPendingApprovals(); // Reload to show pending status
      } else {
        const err = await response.json();
        throw new Error(err.detail || "Failed to submit for approval");
      }
    } catch (e: any) {
      console.error(e);
      toast.error(`Failed to submit for approval: ${e.message}`);
    }
  };

  const handleApproveAndNotify = async (log: AuditLog) => {
    // Admin approves and notifies user
    // First, we need to get the approval ID from pending approvals
    // For simplicity, we'll use the audit log to find the corresponding approval
    try {
      const { data: userData } = await insforge.auth.getCurrentUser();
      const adminName = localStorage.getItem("userName") || "Admin";
      const adminId = userData?.user?.id || localStorage.getItem("userId") || "unknown";

      // Get pending approvals to find the matching one
      const approvalsResponse = await fetch("http://localhost:8011/api/pending-approvals");
      if (!approvalsResponse.ok) {
        throw new Error("Failed to fetch pending approvals");
      }

      const approvalsData = await approvalsResponse.json();
      const matchingApproval = approvalsData.approvals?.find(
        (approval: any) => approval.audit_log_id === log.id || approval.document_id === log.document_id
      );

      if (!matchingApproval) {
        toast.error("No pending approval found for this action. Please ensure it was submitted for approval first.");
        return;
      }

      const response = await fetch("http://localhost:8011/api/approve-and-notify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          approval_id: matchingApproval.id,
          approved_by: adminId,
          approved_by_name: adminName
        })
      });

      if (response.ok) {
        toast.success("Approved and user notified successfully!");
        // Reload audit logs and pending approvals to reflect changes
        loadAuditLogs();
        loadPendingApprovals();
      } else {
        const err = await response.json();
        throw new Error(err.detail || "Failed to approve");
      }
    } catch (e: any) {
      console.error(e);
      toast.error(`Failed to approve: ${e.message}`);
    }
  };

  // Filter out empty strings and null/undefined values for Select component
  // Include both action and action_type to ensure all action types are available
  const uniqueActions = Array.from(new Set(
    logs
      .map(log => log.action_type || log.action || '')
      .filter(action => action && action.trim() !== '')
  ));



  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 py-6 md:py-12 bg-background">
        <div className="container px-4 max-w-6xl">
          <div className="mb-6 md:mb-8">
            <h1 className="text-2xl md:text-4xl font-bold mb-2 flex items-center gap-2 md:gap-3">
              <Shield className="h-6 w-6 md:h-10 md:w-10 text-primary" />
              {t('audit.title')}
            </h1>
            <p className="text-sm md:text-base text-muted-foreground">
              {t('audit.subtitle')}
            </p>
          </div>

          {/* Statistics Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-4 md:mb-6">
            <Card className="border-0 shadow-md">
              <CardContent className="p-4 md:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs md:text-sm text-muted-foreground">{t('audit.totalLogs')}</p>
                    <p className="text-xl md:text-2xl font-bold">{logs.length}</p>
                  </div>
                  <Activity className="h-6 w-6 md:h-8 md:w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-md">
              <CardContent className="p-4 md:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs md:text-sm text-muted-foreground">{t('audit.documents')}</p>
                    <p className="text-xl md:text-2xl font-bold">
                      {logs.filter(l => {
                        const type = String(l.action_type || l.action || '').toLowerCase();
                        return type.includes('upload') || type.includes('doc') || type.includes('file');
                      }).length}
                    </p>
                  </div>
                  <FileText className="h-6 w-6 md:h-8 md:w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-md">
              <CardContent className="p-4 md:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs md:text-sm text-muted-foreground">{t('audit.evaluations')}</p>
                    <p className="text-xl md:text-2xl font-bold">
                      {logs.filter(l => {
                        const type = String(l.action_type || l.action || '').toLowerCase();
                        return type.includes('eval') || type.includes('qual') || type.includes('approv') || type.includes('reject');
                      }).length}
                    </p>
                  </div>
                  <Shield className="h-6 w-6 md:h-8 md:w-8 text-purple-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-md">
              <CardContent className="p-4 md:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs md:text-sm text-muted-foreground">{t('audit.aiOps')}</p>
                    <p className="text-xl md:text-2xl font-bold">
                      {logs.filter(l => {
                        const type = String(l.action_type || l.action || '').toLowerCase();
                        return type.includes('ai') || type.includes('draft') || type.includes('process') || type.includes('auto_save');
                      }).length}
                    </p>
                  </div>
                  <Activity className="h-6 w-6 md:h-8 md:w-8 text-orange-600" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Filters */}
          <Card className="mb-4 md:mb-6 border-0 shadow-md">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base md:text-lg">
                <Filter className="h-4 w-4 md:h-5 md:w-5" />
                {t('audit.filters')}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                <div>
                  <Label htmlFor="filter-action" className="text-xs md:text-sm font-medium mb-1 md:mb-2 block">{t('audit.filterByAction')}</Label>
                  <Select value={filterAction} onValueChange={setFilterAction}>
                    <SelectTrigger id="filter-action" name="filter-action" className="h-9 md:h-10">
                      <SelectValue placeholder={t('audit.allActions')} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t('audit.allActions')}</SelectItem>
                      {uniqueActions.map(action => {
                        // Ensure action is not empty and is a valid string
                        const safeAction = (action || 'unknown').trim();
                        if (!safeAction || safeAction === '') return null;
                        // Get formatted action name
                        const formattedName = getActionName(safeAction, safeAction);
                        return (
                          <SelectItem key={safeAction} value={safeAction}>
                            {formattedName}
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="search-audit-logs" className="text-xs md:text-sm font-medium mb-1 md:mb-2 block">{t('audit.searchLabel')}</Label>
                  <Input
                    id="search-audit-logs"
                    name="search-audit-logs"
                    placeholder={t('audit.searchPlaceholder')}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="h-9 md:h-10"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Financial Comparison Ranking */}
          {financialBids.length > 0 && (
            <Card className="mb-6 border-0 shadow-md">
              <CardHeader className="bg-slate-50 rounded-t-lg pb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Activity className="h-5 w-5 text-blue-600" />
                    <CardTitle className="text-lg">Financial Comparison Ranking</CardTitle>
                  </div>
                  <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">
                    Live Rankings
                  </Badge>
                </div>
                <CardDescription>
                  Dynamic sorting based on Net Evaluated Value (L1 Lowest to Highest)
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-100 text-slate-600 font-semibold border-b">
                      <tr>
                        <th className="px-4 py-3">Rank</th>
                        <th className="px-4 py-3">Bidder/Vendor Name</th>
                        <th className="px-4 py-3 text-right">Base Quote (₹)</th>
                        <th className="px-4 py-3 text-right">Tax & Cess</th>
                        <th className="px-4 py-3 text-right">Net Evaluated Value (₹)</th>
                        <th className="px-4 py-3 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {financialBids.map((bid, index) => (
                        <tr key={bid.id} className={index === 0 ? "bg-green-50/50" : "hover:bg-slate-50"}>
                          <td className="px-4 py-3 font-medium">
                            <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${index === 0 ? "bg-green-600 text-white" :
                                index === 1 ? "bg-blue-600 text-white" : "bg-slate-200 text-slate-700"
                              }`}>
                              L{index + 1}
                            </span>
                          </td>
                          <td className="px-4 py-3 font-medium text-slate-900">{bid.bidder_name}</td>
                          <td className="px-4 py-3 text-right font-mono text-slate-600">
                            {Number(bid.base_quote).toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                          </td>
                          <td className="px-4 py-3 text-right text-slate-500 text-xs">
                            GST: {bid.gst_rate}% | TDS: {bid.tds_rate}%
                          </td>
                          <td className="px-4 py-3 text-right font-bold font-mono text-slate-800">
                            {Number(bid.net_value).toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <Badge variant="outline" className={index === 0 ? "border-green-500 text-green-700 bg-green-50" : ""}>
                              {index === 0 ? "L1 Winner" : `Rank ${index + 1}`}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Audit Logs */}
          <Card className="border-0 shadow-md">
            <CardHeader className="pb-3">
              <CardTitle className="text-base md:text-lg">{t('audit.activityLog')}</CardTitle>
              <CardDescription className="text-xs md:text-sm">
                Showing {filteredLogs.length} of {logs.length} total entries
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0">

              {filteredLogs.length === 0 ? (
                <div className="text-center py-8 md:py-12">
                  <Shield className="h-12 w-12 md:h-16 md:w-16 mx-auto mb-4 text-muted-foreground opacity-30" />
                  <p className="text-sm md:text-base text-muted-foreground">{t('audit.noLogs')}</p>
                  {logs.length === 0 && (
                    <p className="text-xs md:text-sm text-muted-foreground mt-2">
                      Audit logs will appear here after you perform actions like uploading documents or evaluating bids.
                    </p>
                  )}
                </div>
              ) : (
                <div className="space-y-3 md:space-y-4">
                  {filteredLogs.map((log) => {
                    const { date, time } = formatTimestamp(log.created_at || log.timestamp || new Date().toISOString());
                    const details = log.details || log.changes || {};

                    return (
                      <div
                        key={log.id}
                        className="p-3 md:p-4 rounded-lg border hover:shadow-md transition-shadow"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-2">
                          <div className="flex items-start gap-2 md:gap-3 flex-1">
                            {getActionBadge(log.action, log.action_type)}
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-sm md:text-base break-words">
                                {getActionName(log.action, log.action_type)}
                              </p>
                              <div className="flex items-center gap-2 text-xs md:text-sm text-muted-foreground mt-1">
                                <Clock className="h-3 w-3 flex-shrink-0" />
                                <span className="break-words">{date} at {time}</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="mt-3 p-2 md:p-3 bg-muted/50 rounded-md">
                          <p className="text-xs font-medium text-muted-foreground mb-2">{t('audit.details')}:</p>
                          <div className="text-xs md:text-sm space-y-1">
                            {Object.entries(details)
                              .sort(([a], [b]) => {
                                // Sort prominent keys to the top
                                const priority = [
                                  'username',
                                  'email',
                                  'vendor_name',
                                  'document',
                                  'project_name',
                                  'budget',
                                  'score',
                                  'evaluation_status',
                                  'document_type',
                                  'source',
                                  'filename',
                                  'user_id',
                                  'timestamp'
                                ];
                                const aIdx = priority.indexOf(a.toLowerCase());
                                const bIdx = priority.indexOf(b.toLowerCase());
                                if (aIdx !== -1 && bIdx !== -1) return aIdx - bIdx;
                                if (aIdx !== -1) return -1;
                                if (bIdx !== -1) return 1;
                                return a.localeCompare(b);
                              })
                              .map(([key, value]) => (
                                <div key={key} className="flex flex-col sm:flex-row sm:gap-2 break-words">
                                  <span className="font-semibold text-muted-foreground min-w-[120px]">{formatKey(key)}:</span>
                                  <span className="text-foreground break-all">
                                    {formatValue(key, value)}
                                  </span>
                                </div>
                              ))}
                          </div>

                          {/* ROLE-BASED APPROVAL BUTTONS */}
                          <div className="mt-3 flex justify-end gap-2">
                            {(() => {
                              // Check if this log has a pending approval
                              const hasPendingApproval = pendingApprovals.some(
                                (approval: any) =>
                                  approval.audit_log_id === log.id ||
                                  approval.document_id === log.document_id
                              );

                              // Officer view: Show submit button only for primary actions that need approval
                              // Check strict officer role first
                              if (localStorage.getItem("userRole") === 'officer' || (localStorage.getItem("userRole") !== 'admin' && localStorage.getItem("isAdmin") !== "true")) {
                                const submittableActions = ['bid_evaluation', 'pdf_generated_auto_save', 'document_upload', 'evaluation', 'upload'];

                                const normalize = (s: string) => (s || '').toLowerCase().replace(/\s+/g, '_').trim();
                                const normAction = normalize(log.action);
                                const normType = normalize(log.action_type);

                                const isSubmittable = submittableActions.some(a => normAction === a || normType === a || normAction.includes(a) || normType.includes(a));

                                // Do not show if already an approval action OR already approved in details
                                const isAlreadyApproval = normAction.includes('approv') ||
                                  normType.includes('approv') ||
                                  normAction.includes('reject') ||
                                  normType.includes('request') ||
                                  (log.details?.status || '').toLowerCase() === 'approved';

                                // Show approved status if relevant
                                if (isAlreadyApproval && (log.details?.status || '').toLowerCase() === 'approved') {
                                  return (
                                    <span className="text-xs text-green-600 font-medium mr-2 self-center flex items-center">
                                      <CheckCircle className="h-3 w-3 mr-1" />
                                      Admin Approved
                                    </span>
                                  );
                                }

                                if (!isSubmittable || (isAlreadyApproval && !normAction.includes('evaluation'))) return null;

                                return (
                                  <>
                                    {hasPendingApproval && (
                                      <span className="text-xs text-orange-600 font-medium mr-2 self-center">
                                        ⏳ Pending Admin Approval
                                      </span>
                                    )}
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      className="bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200"
                                      onClick={() => handleSubmitForApproval(log)}
                                      disabled={hasPendingApproval}
                                    >
                                      <CheckCircle className="h-4 w-4 mr-1" />
                                      {hasPendingApproval ? "Already Submitted" : "Submit for Admin Approval"}
                                    </Button>
                                  </>
                                );
                              }

                              // Admin/Officer view: Allow approvals if they have admin privileges (which officers now do)
                              // We remove the strict 'officer' exclusion to let them approve
                              if (localStorage.getItem("isAdmin") === "true") {
                                if (hasPendingApproval) {
                                  return (
                                    <>
                                      <span className="text-xs text-orange-600 font-medium mr-2 self-center">
                                        ⏳ Pending Your Approval
                                      </span>
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        className="bg-green-50 hover:bg-green-100 text-green-700 border-green-200"
                                        onClick={() => handleApproveAndNotify(log)}
                                      >
                                        <CheckCircle className="h-4 w-4 mr-1" />
                                        {t('audit.approveNotify')}
                                      </Button>
                                    </>
                                  );
                                } else {
                                  // Check if this was already approved
                                  return (
                                    <span className="text-xs text-gray-500 italic self-center">
                                      Not submitted for approval
                                    </span>
                                  );
                                }
                              }

                              return null;
                            })()}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Compliance Info */}
          <Card className="mt-4 md:mt-6 bg-green-50 border-green-200 border-0 shadow-md">
            <CardContent className="p-4 md:p-6">
              <div className="flex items-start gap-2 md:gap-3">
                <Shield className="h-5 w-5 md:h-6 md:w-6 text-green-600 mt-0.5 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-sm md:text-base text-green-900 mb-1">
                    {t('audit.compliance')}
                  </h3>
                  <p className="text-xs md:text-sm text-green-800">
                    All system activities are logged with timestamps, user information, and detailed changes
                    to ensure full transparency and compliance with Government of India audit requirements.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Audit;
