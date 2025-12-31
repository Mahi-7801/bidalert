import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  FileText, Upload, BarChart3, Clock, CheckCircle, AlertCircle,
  TrendingUp, Users, Shield, Activity, Sparkles, GitCompare,
  Calendar, DollarSign, Target, Eye, ArrowRight, AlertTriangle, Settings as SettingsIcon
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { insforge, insforgeAdmin } from "@/lib/insforge";
import { localAuth } from "@/services/localAuth";
import localDB from "@/services/localDB";
import { toast } from "sonner";
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface DashboardData {
  totalTenders: number;
  activeTenders: number;
  inactiveTenders: number;
  activeBids: number;
  underEvaluation: number;
  underCompliance: number;
  upcomingDeadlines: number;
  upcomingEvaluations: number;
  totalBudget: number;
  allocatedBudget: number;
  remainingBudget: number;
  avgCompliance: number;
  compliantTenders: number;
  nonCompliantTenders: number;
  pendingEvaluations: number;
  completedEvaluations: number;
}

interface Tender {
  id: string;
  filename: string;
  document_type: string;
  status: string;
  created_at: string;
  file_size?: number;
  complianceScore?: number;
  estimatedValue?: number;
}

interface EvaluationStatus {
  document_id: string;
  filename: string;
  tenderRank: number;
  evaluationProgress: number;
  vendorName?: string;
}



interface BidStatus {
  vendor_name: string;
  tender_id: string;
  status: string;
  final_score: number;
}

const Dashboard = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [myBidStatus, setMyBidStatus] = useState<BidStatus | null>(null);
  const [dashboardData, setDashboardData] = useState<DashboardData>({
    totalTenders: 0,
    activeTenders: 0,
    inactiveTenders: 0,
    activeBids: 0,
    underEvaluation: 0,
    underCompliance: 0,
    upcomingDeadlines: 0,
    upcomingEvaluations: 0,
    totalBudget: 0,
    allocatedBudget: 0,
    remainingBudget: 0,
    avgCompliance: 0,
    compliantTenders: 0,
    nonCompliantTenders: 0,
    pendingEvaluations: 0,
    completedEvaluations: 0
  });
  const [activeTenders, setActiveTenders] = useState<Tender[]>([]);
  const [evaluationStatus, setEvaluationStatus] = useState<EvaluationStatus[]>([]);
  const [recentDocuments, setRecentDocuments] = useState<Tender[]>([]);
  const [pendingApprovals, setPendingApprovals] = useState<EvaluationStatus[]>([]);
  const [monthlyTrend, setMonthlyTrend] = useState<any[]>([]);
  const [complianceDistribution, setComplianceDistribution] = useState<any[]>([]);
  const [departmentSpend, setDepartmentSpend] = useState<any[]>([]);

  useEffect(() => {
    loadDashboardData();
    // Refresh every 30 seconds
    const interval = setInterval(loadDashboardData, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);

      const isAdmin =
        typeof window !== "undefined" && localStorage.getItem("isAdmin") === "true";

      const { data: userData, error: authError } = await insforge.auth.getCurrentUser() as any;

      if (!isAdmin && (authError || !userData?.user?.id)) {
        toast.error('Please sign in to access dashboard');
        navigate('/');
        return;
      }

      // Record login for admin view (local-only history) for normal users
      if (!isAdmin && userData?.user) {
        try {
          const email = userData.user.email || "";
          const meta: any = (userData as any).user?.user_metadata || {};
          const name =
            meta.full_name ||
            meta.name ||
            email.split("@")[0] ||
            "User";

          if (email) {
            const raw = localStorage.getItem("userLogins");
            const parsed: Array<{ email: string; name: string; lastLogin: string }> =
              raw ? JSON.parse(raw) : [];
            const now = new Date().toISOString();
            const existingIndex = parsed.findIndex((u) => u.email === email);
            if (existingIndex >= 0) {
              parsed[existingIndex] = { ...parsed[existingIndex], name, lastLogin: now };
            } else {
              parsed.push({ email, name, lastLogin: now });
            }
            localStorage.setItem("userLogins", JSON.stringify(parsed));
          }
        } catch (e) {
          console.warn("Failed to record login history:", e);
        }
      }

      // Fetch all documents using localDB
      let allDocs: any[] = [];
      try {
        allDocs = await localDB.getDocuments(!isAdmin ? userData?.user?.id : undefined);
      } catch (err) {
        console.warn('Failed to fetch documents:', err);
      }

      // Fetch document analyses using localDB
      let allAnalyses: any[] = [];
      try {
        allAnalyses = await localDB.getAnalyses(!isAdmin ? userData?.user?.id : undefined);
      } catch (err) {
        console.warn('Failed to fetch analyses:', err);
      }

      // Fetch evaluations using localDB
      let allEvaluations: any[] = [];
      try {
        allEvaluations = await localDB.getEvaluations(!isAdmin ? userData?.user?.id : undefined);
      } catch (err) {
        console.warn('Failed to fetch evaluations:', err);
      }


      // Fetch user's bid status from audit logs (Latest "Final Selection")
      // Fetch user's bid status from audit logs (Latest "Final Selection")
      try {
        // We use localDB directly to ensure proper filtering
        // Note: Regular users might not see Admin's selection events if they are filtered out. 
        // We allow fetching logs if we want to check for public announcements, but for strict isolation 
        // as requested ("show only this user information"), we will filter by userId for non-admins.
        // This means strictly speaking, a user might not see the "You have been selected" message 
        // unless they triggered the event themselves or we have a public announcements table.
        // For this secure implementation, we default to filtering. 

        // HOWEVER, to enable the "My Bid Status" feature to work for the demo user if they are the winner, 
        // we might fundamentally need to fetch global selection events. 
        // Given the strict "show only this user information", we will stick to the filtered view.
        // Only Admin will see the global selection status here.

        const logs = await localDB.getAuditLogs(!isAdmin ? userData?.user?.id : undefined);

        const selectionEvents = logs.filter((l: any) => l.action_type === 'final_vendor_selection');

        if (selectionEvents.length > 0) {
          // Get the latest selection
          const latest = selectionEvents[0];

          const details = typeof latest.details === 'string'
            ? JSON.parse(latest.details)
            : latest.details;

          const selectedVendor = details.selected_vendor;

          if (selectedVendor) {
            // For Admin: Show the selection
            // For User: Only show if they are the selected vendor (logic would go here if we had access to the event)
            // Since we filtered logs by UserID, a regular user will only see this if THEY performed the selection (unlikely)
            // So this effectively hides it for regular users, which is secure.

            setMyBidStatus({
              vendor_name: selectedVendor.vendor_name,
              tender_id: details.tender_id || "TDR-2025-AP-1023",
              status: selectedVendor.status,
              final_score: selectedVendor.final_score
            });
          }
        } else {
          setMyBidStatus(null);
        }
      } catch (e) {
        console.warn("Failed to fetch bid status", e);
      }

      // Calculate statistics

      // Map analyses to documents
      const docsWithAnalysis = allDocs.map(doc => {
        const analysis = allAnalyses.find(a => a.document_id === doc.id);
        const extractedData = analysis?.extracted_data || {};

        // Improved parsing for financial values
        const parseValue = (val: any) => {
          if (!val) return 0;
          // Handle number
          if (typeof val === 'number') return val;
          // Handle string: Remove commas, spaces, currency symbols, and non-numeric chars except dot
          const str = String(val).replace(/,/g, '').replace(/[^\d.]/g, '');
          return parseFloat(str) || 0;
        };

        const estimatedValue = parseValue(extractedData.estimatedValue || extractedData.budget || extractedData.approximateValue);

        return {
          ...doc,
          complianceScore: analysis ? Number(analysis.compliance_score) || 0 : 0,
          estimatedValue: estimatedValue
        };
      });

      // Calculate KPIs
      const totalTenders = allDocs.length;
      const activeTendersList = docsWithAnalysis.filter(d => d.status === 'analyzed' || d.status === 'uploaded');
      const activeTendersCount = activeTendersList.length;
      const inactiveTendersCount = totalTenders - activeTendersCount;

      const underEvaluation = docsWithAnalysis.filter(d =>
        d.status === 'uploaded' && !allEvaluations.find(e => e.document_id === d.id)
      ).length;
      const underCompliance = docsWithAnalysis.filter(d =>
        d.status === 'analyzed' && (d.complianceScore || 0) < 60
      ).length;
      const activeBids = underEvaluation + underCompliance;

      // Calculate budgets
      const totalBudget = docsWithAnalysis.reduce((sum, d) => sum + (d.estimatedValue || 0), 0) / 10000000; // Convert to Crores
      const allocatedBudget = docsWithAnalysis
        .filter(d => d.status === 'analyzed')
        .reduce((sum, d) => sum + (d.estimatedValue || 0), 0) / 10000000;
      const remainingBudget = totalBudget - allocatedBudget;

      // Calculate compliance
      const complianceScores = docsWithAnalysis
        .map(d => d.complianceScore)
        .filter(score => score > 0);
      const avgCompliance = complianceScores.length > 0
        ? Math.round(complianceScores.reduce((sum, s) => sum + s, 0) / complianceScores.length)
        : 0;
      const compliantTenders = docsWithAnalysis.filter(d => (d.complianceScore || 0) >= 60).length;
      const nonCompliantTenders = docsWithAnalysis.filter(d => (d.complianceScore || 0) > 0 && (d.complianceScore || 0) < 60).length;

      // Evaluations
      const pendingEvaluations = allDocs.filter(d =>
        d.status === 'analyzed' && !allEvaluations.find(e => e.document_id === d.id)
      ).length;
      const completedEvaluations = allEvaluations.length;

      // Upcoming deadlines (within next 7 days)
      const today = new Date();
      const nextWeek = new Date(today);
      nextWeek.setDate(today.getDate() + 7);
      const upcomingDeadlines = 0; // TODO: Calculate from extracted dates
      const upcomingEvaluations = 0; // TODO: Calculate from evaluation deadlines

      setDashboardData({
        totalTenders,
        activeTenders: activeTendersCount,
        inactiveTenders: inactiveTendersCount,
        activeBids,
        underEvaluation,
        underCompliance,
        upcomingDeadlines,
        upcomingEvaluations,
        totalBudget: Math.round(totalBudget * 100) / 100,
        allocatedBudget: Math.round(allocatedBudget * 100) / 100,
        remainingBudget: Math.round(remainingBudget * 100) / 100,
        avgCompliance,
        compliantTenders,
        nonCompliantTenders,
        pendingEvaluations,
        completedEvaluations
      });

      // Set active tenders
      setActiveTenders(activeTendersList.slice(0, 5));

      // Set evaluation status
      const evalStatus: EvaluationStatus[] = docsWithAnalysis.slice(0, 5).map(doc => {
        const evaluation = allEvaluations.find(e => e.document_id === doc.id);
        const overallScore = evaluation ? Number(evaluation.overall_score) || 0 : 0;

        // Find bidder/vendor name from analysis if available
        const analysis = allAnalyses.find(a => a.document_id === doc.id);
        const bidderName = analysis?.extracted_data?.bidder_name ||
          analysis?.extracted_data?.vendor_name ||
          analysis?.extracted_data?.name_of_firm ||
          doc.filename.split('.')[0];

        return {
          document_id: doc.id,
          filename: doc.filename,
          tenderRank: overallScore,
          evaluationProgress: evaluation ? 100 : 0,
          vendorName: bidderName,
          evaluation: "Evaluation"
        };
      });
      setEvaluationStatus(evalStatus);

      // Set recent documents
      setRecentDocuments(docsWithAnalysis.slice(0, 5));

      // Set pending approvals (documents with low compliance or no evaluation)
      const pending = docsWithAnalysis
        .filter(d => (d.complianceScore || 0) < 60 || !allEvaluations.find(e => e.document_id === d.id))
        .slice(0, 2)
        .map(doc => {
          const analysis = allAnalyses.find(a => a.document_id === doc.id);
          const bidderName = analysis?.extracted_data?.bidder_name ||
            analysis?.extracted_data?.vendor_name ||
            analysis?.extracted_data?.name_of_firm ||
            doc.filename.split('.')[0];

          return {
            document_id: doc.id,
            filename: doc.filename,
            tenderRank: doc.complianceScore || 0,
            evaluationProgress: allEvaluations.find(e => e.document_id === doc.id) ? 100 : 0,
            vendorName: bidderName
          };
        });
      setPendingApprovals(pending);

      // Generate monthly trend data (last 12 months)
      const monthlyData: any[] = [];
      for (let i = 11; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        const monthStart = new Date(date.getFullYear(), date.getMonth(), 1);
        const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0);

        const monthDocs = allDocs.filter(d => {
          const docDate = new Date(d.created_at);
          return docDate >= monthStart && docDate <= monthEnd;
        });
        const monthBudget = docsWithAnalysis
          .filter(d => {
            const docDate = new Date(d.created_at);
            return docDate >= monthStart && docDate <= monthEnd;
          })
          .reduce((sum, d) => sum + (d.estimatedValue || 0), 0) / 10000000;

        monthlyData.push({
          month: date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
          tenders: monthDocs.length,
          budget: Math.round(monthBudget * 100) / 100
        });
      }
      setMonthlyTrend(monthlyData);

      // Generate compliance distribution
      const complianceRanges = [
        { range: '90-100', min: 90, max: 100, count: 0 },
        { range: '80-89', min: 80, max: 89, count: 0 },
        { range: '70-79', min: 70, max: 79, count: 0 },
        { range: '<70', min: 0, max: 69, count: 0 }
      ];

      docsWithAnalysis.forEach(doc => {
        const score = doc.complianceScore || 0;
        if (score >= 90) complianceRanges[0].count++;
        else if (score >= 80) complianceRanges[1].count++;
        else if (score >= 70) complianceRanges[2].count++;
        else if (score > 0) complianceRanges[3].count++;
      });

      setComplianceDistribution(complianceRanges.map(r => ({
        range: r.range,
        count: r.count
      })));

      // Generate department spend (using document types as departments)
      const departmentMap: Record<string, number> = {};
      docsWithAnalysis.forEach(doc => {
        const dept = doc.document_type || 'Other';
        departmentMap[dept] = (departmentMap[dept] || 0) + (doc.estimatedValue || 0);
      });

      const departmentData = Object.entries(departmentMap).map(([name, value]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        value: Math.round((value / 10000000) * 100) / 100
      }));

      if (departmentData.length === 0) {
        departmentData.push({ name: 'Tender Value', value: totalBudget });
      }

      setDepartmentSpend(departmentData);

    } catch (error: any) {
      console.error('Dashboard error:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const COLORS = ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444'];



  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50">
      <Header />

      <main className="flex-1 py-8">
        <div className="container px-4 max-w-7xl">
          {/* Title Section */}
          <div className="mb-8 bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-sm border border-slate-200/50">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  {t('dashboard.title')}
                </h1>
                <p className="text-slate-600 font-medium">
                  bidalert.in
                </p>
              </div>
              <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-green-50 rounded-lg border border-green-200">
                <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium text-green-700">{t('dashboard.liveData')}</span>
              </div>
            </div>
          </div>

          {/* MY BID STATUS NOTIFICATION */}
          {myBidStatus && (
            <Card className={`mb-8 border-l-4 shadow-md ${myBidStatus.status === 'Selected'
              ? 'border-l-green-500 bg-green-50/50'
              : 'border-l-red-500 bg-red-50/50'
              }`}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-2xl font-bold flex items-center gap-2 mb-2">
                      {myBidStatus.status === 'Selected' ? (
                        <>
                          <CheckCircle className="h-8 w-8 text-green-600" />
                          <span className="text-green-800">Congratulations! You have been Selected.</span>
                        </>
                      ) : (
                        <>
                          <AlertTriangle className="h-8 w-8 text-red-600" />
                          <span className="text-red-800">Bid Status: Not Selected</span>
                        </>
                      )}
                    </h2>
                    <p className="text-slate-700 mb-4">
                      Tender Ref: <span className="font-semibold">{myBidStatus.tender_id}</span>
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-4">
                      <div className="p-3 bg-white rounded-lg border shadow-sm">
                        <p className="text-xs text-muted-foreground uppercase font-bold">Your Score</p>
                        <p className="text-xl font-bold">{myBidStatus.final_score}/100</p>
                      </div>
                      {myBidStatus.status === 'Selected' && (
                        <div className="p-3 bg-white rounded-lg border shadow-sm">
                          <p className="text-xs text-muted-foreground uppercase font-bold">Next Step</p>
                          <p className="text-sm font-medium">Await LOA Issuance</p>
                        </div>
                      )}
                    </div>
                  </div>
                  {myBidStatus.status === 'Selected' && (
                    <Button className="bg-green-600 hover:bg-green-700 text-white">
                      View LOA Details
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            {/* Total Tenders */}
            <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-gradient-to-br from-blue-50 to-blue-100/50">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-4 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 shadow-lg">
                    <FileText className="h-6 w-6 text-white" />
                  </div>
                  <TrendingUp className="h-5 w-5 text-blue-600 opacity-50" />
                </div>
                <div className="text-4xl font-bold mb-1 text-slate-800">{dashboardData.totalTenders}</div>
                <div className="text-sm font-semibold text-slate-600 mb-2">{t('dashboard.totalTenders')}</div>
                <div className="flex items-center gap-3 mt-3 pt-3 border-t border-blue-200/50">
                  <div className="flex items-center gap-1">
                    <div className="h-2 w-2 bg-green-500 rounded-full"></div>
                    <span className="text-xs font-medium text-slate-600">{dashboardData.activeTenders} {t('dashboard.active')}</span>
                  </div>
                  <span className="text-xs text-slate-400">•</span>
                  <div className="flex items-center gap-1">
                    <div className="h-2 w-2 bg-slate-400 rounded-full"></div>
                    <span className="text-xs font-medium text-slate-600">{dashboardData.inactiveTenders} {t('dashboard.inactive')}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Active Bids */}
            <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-gradient-to-br from-green-50 to-emerald-100/50">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-4 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 shadow-lg">
                    <Activity className="h-6 w-6 text-white" />
                  </div>
                  <TrendingUp className="h-5 w-5 text-green-600 opacity-50" />
                </div>
                <div className="text-4xl font-bold mb-1 text-slate-800">{dashboardData.activeBids}</div>
                <div className="text-sm font-semibold text-slate-600 mb-2">{t('dashboard.activeBids')}</div>
                <div className="flex items-center gap-3 mt-3 pt-3 border-t border-green-200/50">
                  <div className="flex items-center gap-1">
                    <div className="h-2 w-2 bg-yellow-500 rounded-full"></div>
                    <span className="text-xs font-medium text-slate-600">{dashboardData.underEvaluation} {t('dashboard.underEvaluation')}</span>
                  </div>
                  <span className="text-xs text-slate-400">•</span>
                  <div className="flex items-center gap-1">
                    <div className="h-2 w-2 bg-orange-500 rounded-full"></div>
                    <span className="text-xs font-medium text-slate-600">{dashboardData.underCompliance} {t('dashboard.underCompliance')}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Upcoming Deadlines */}
            <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-gradient-to-br from-orange-50 to-amber-100/50">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-4 rounded-xl bg-gradient-to-br from-orange-500 to-amber-600 shadow-lg">
                    <Calendar className="h-6 w-6 text-white" />
                  </div>
                  <Clock className="h-5 w-5 text-orange-600 opacity-50" />
                </div>
                <div className="text-4xl font-bold mb-1 text-slate-800">{dashboardData.upcomingDeadlines}</div>
                <div className="text-sm font-semibold text-slate-600 mb-2">{t('dashboard.upcomingDeadlines')}</div>
                <div className="flex items-center gap-3 mt-3 pt-3 border-t border-orange-200/50">
                  <div className="flex items-center gap-1">
                    <FileText className="h-3 w-3 text-orange-600" />
                    <span className="text-xs font-medium text-slate-600">{dashboardData.upcomingDeadlines} {t('dashboard.tenders')}</span>
                  </div>
                  <span className="text-xs text-slate-400">•</span>
                  <div className="flex items-center gap-1">
                    <BarChart3 className="h-3 w-3 text-orange-600" />
                    <span className="text-xs font-medium text-slate-600">{dashboardData.upcomingEvaluations} {t('dashboard.evaluations')}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Total Budget */}
            <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-gradient-to-br from-purple-50 to-violet-100/50">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-4 rounded-xl bg-gradient-to-br from-purple-500 to-violet-600 shadow-lg">
                    <DollarSign className="h-6 w-6 text-white" />
                  </div>
                  <TrendingUp className="h-5 w-5 text-purple-600 opacity-50" />
                </div>
                <div className="text-4xl font-bold mb-1 text-slate-800">₹{dashboardData.totalBudget.toFixed(2)} Cr</div>
                <div className="text-sm font-semibold text-slate-600 mb-2">{t('dashboard.totalBudget')}</div>
                <div className="flex items-center gap-3 mt-3 pt-3 border-t border-purple-200/50">
                  <div className="flex items-center gap-1">
                    <div className="h-2 w-2 bg-purple-500 rounded-full"></div>
                    <span className="text-xs font-medium text-slate-600">₹{dashboardData.allocatedBudget.toFixed(2)} Cr {t('dashboard.allocated')}</span>
                  </div>
                  <span className="text-xs text-slate-400">•</span>
                  <div className="flex items-center gap-1">
                    <div className="h-2 w-2 bg-slate-400 rounded-full"></div>
                    <span className="text-xs font-medium text-slate-600">₹{dashboardData.remainingBudget.toFixed(2)} Cr {t('dashboard.remaining')}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Avg Compliance */}
            <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-gradient-to-br from-indigo-50 to-blue-100/50">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 shadow-lg">
                    <Shield className="h-6 w-6 text-white" />
                  </div>
                  <div className={`h-3 w-3 rounded-full ${dashboardData.avgCompliance >= 60 ? 'bg-green-500' : dashboardData.avgCompliance >= 40 ? 'bg-yellow-500' : 'bg-red-500'} animate-pulse`}></div>
                </div>
                <div className="text-4xl font-bold mb-1 text-slate-800">{dashboardData.avgCompliance}%</div>
                <div className="text-sm font-semibold text-slate-600 mb-2">{t('dashboard.avgCompliance')}</div>
                <div className="flex items-center gap-3 mt-3 pt-3 border-t border-indigo-200/50">
                  <div className="flex items-center gap-1">
                    <CheckCircle className="h-3 w-3 text-green-600" />
                    <span className="text-xs font-medium text-slate-600">{dashboardData.compliantTenders} {t('dashboard.compliant')}</span>
                  </div>
                  <span className="text-xs text-slate-400">•</span>
                  <div className="flex items-center gap-1">
                    <AlertCircle className="h-3 w-3 text-red-600" />
                    <span className="text-xs font-medium text-slate-600">{dashboardData.nonCompliantTenders} {t('dashboard.nonCompliant')}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Evaluations */}
            <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-gradient-to-br from-teal-50 to-cyan-100/50">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-4 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-600 shadow-lg">
                    <BarChart3 className="h-6 w-6 text-white" />
                  </div>
                  <Activity className="h-5 w-5 text-teal-600 opacity-50" />
                </div>
                <div className="text-4xl font-bold mb-1 text-slate-800">{dashboardData.pendingEvaluations}</div>
                <div className="text-sm font-semibold text-slate-600 mb-2">{t('dashboard.evaluations')}</div>
                <div className="flex items-center gap-3 mt-3 pt-3 border-t border-teal-200/50">
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3 text-orange-600" />
                    <span className="text-xs font-medium text-slate-600">{dashboardData.pendingEvaluations} {t('dashboard.pending')}</span>
                  </div>
                  <span className="text-xs text-slate-400">•</span>
                  <div className="flex items-center gap-1">
                    <CheckCircle className="h-3 w-3 text-green-600" />
                    <span className="text-xs font-medium text-slate-600">{dashboardData.completedEvaluations} {t('dashboard.completed')}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
            <Button asChild className="h-14 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg hover:shadow-xl transition-all duration-300 border-0">
              <Link to="/users" className="flex items-center justify-center">
                <Users className="mr-2 h-5 w-5" />
                <span className="font-semibold">Users</span>
              </Link>
            </Button>
            {/* Approvals, Tenders, Settings - Only for Admin or Officer */}
            {(localStorage.getItem("isAdmin") === 'true' || localStorage.getItem("userRole") === 'officer') ? (
              <>
                <Button asChild variant="outline" className="h-14 border-2 hover:bg-slate-50 hover:border-slate-300 transition-all duration-300 shadow-sm hover:shadow-md">
                  <Link to="/bid-evaluation-flow" className="flex items-center justify-center">
                    <CheckCircle className="mr-2 h-5 w-5" />
                    <span className="font-semibold">Approvals</span>
                  </Link>
                </Button>
                <Button asChild variant="outline" className="h-14 border-2 hover:bg-slate-50 hover:border-slate-300 transition-all duration-300 shadow-sm hover:shadow-md">
                  <Link to="/documents" className="flex items-center justify-center">
                    <FileText className="mr-2 h-5 w-5" />
                    <span className="font-semibold">Tenders</span>
                  </Link>
                </Button>
                <Button asChild variant="outline" className="h-14 border-2 hover:bg-slate-50 hover:border-slate-300 transition-all duration-300 shadow-sm hover:shadow-md">
                  <Link to="/settings" className="flex items-center justify-center">
                    <SettingsIcon className="mr-2 h-5 w-5" />
                    <span className="font-semibold">Settings</span>
                  </Link>
                </Button>
              </>
            ) : null}
            {/* Reports button only for Admin or Officer */}
            {(localStorage.getItem("isAdmin") === 'true' || localStorage.getItem("userRole") === 'officer') ? (
              <Button asChild variant="outline" className="h-14 border-2 hover:bg-slate-50 hover:border-slate-300 transition-all duration-300 shadow-sm hover:shadow-md">
                <Link to="/reports" className="flex items-center justify-center">
                  <BarChart3 className="mr-2 h-5 w-5" />
                  <span className="font-semibold">Reports</span>
                </Link>
              </Button>
            ) : null}

            {/* Upload button only for Admin or Officer */}
            {(localStorage.getItem("isAdmin") === 'true' || localStorage.getItem("userRole") === 'officer') ? (
              <Button asChild variant="outline" className="h-14 border-2 hover:bg-slate-50 hover:border-slate-300 transition-all duration-300 shadow-sm hover:shadow-md">
                <Link to="/upload" className="flex items-center justify-center">
                  <Upload className="mr-2 h-5 w-5" />
                  <span className="font-semibold">{t('dashboard.upload')}</span>
                </Link>
              </Button>
            ) : null}
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* Monthly Trend */}
            <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
              <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b">
                <CardTitle className="text-xl font-bold text-slate-800">{t('dashboard.monthlyTrend')}</CardTitle>
                <CardDescription className="text-slate-600">{t('dashboard.monthlyTrendDesc')}</CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={monthlyTrend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
                    <YAxis yAxisId="left" stroke="#64748b" fontSize={12} />
                    <YAxis yAxisId="right" orientation="right" stroke="#64748b" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'white',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                      }}
                    />
                    <Legend />
                    <Line
                      yAxisId="left"
                      type="monotone"
                      dataKey="tenders"
                      stroke="#3b82f6"
                      strokeWidth={3}
                      dot={{ fill: '#3b82f6', r: 4 }}
                      name={t('dashboard.tenders')}
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="budget"
                      stroke="#10b981"
                      strokeWidth={3}
                      dot={{ fill: '#10b981', r: 4 }}
                      name={t('dashboard.budgetCr')}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Spend Analysis by Department */}
            <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
              <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50 border-b">
                <CardTitle className="text-xl font-bold text-slate-800">{t('dashboard.spendAnalysis')}</CardTitle>
                <CardDescription className="text-slate-600">{t('dashboard.spendAnalysisDesc')}</CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={departmentSpend}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {departmentSpend.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'white',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                      }}
                      formatter={(value: any) => `₹${value} Cr`}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Compliance Distribution */}
          <Card className="mb-6 border-0 shadow-lg bg-white/80 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-indigo-50 to-blue-50 border-b">
              <CardTitle className="text-xl font-bold text-slate-800">{t('dashboard.complianceDistribution')}</CardTitle>
              <CardDescription className="text-slate-600">{t('dashboard.complianceDistributionDesc')}</CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={complianceDistribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="range"
                    stroke="#64748b"
                    fontSize={12}
                    tick={{ fill: '#64748b' }}
                  />
                  <YAxis
                    stroke="#64748b"
                    fontSize={12}
                    tick={{ fill: '#64748b' }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                    }}
                  />
                  <Bar
                    dataKey="count"
                    fill="url(#colorGradient)"
                    name="Number of Documents"
                    radius={[8, 8, 0, 0]}
                  >
                    {complianceDistribution.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={
                          entry.range === '90-100' ? '#10b981' :
                            entry.range === '80-89' ? '#3b82f6' :
                              entry.range === '70-79' ? '#f59e0b' :
                                '#ef4444'
                        }
                      />
                    ))}
                  </Bar>
                  <defs>
                    <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.8} />
                      <stop offset="100%" stopColor="#3b82f6" stopOpacity={0.3} />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Lists Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* Active Tenders */}
            <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
              <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50 border-b">
                <CardTitle className="text-xl font-bold text-slate-800">{t('dashboard.active')} {t('dashboard.tenders')}</CardTitle>
                <CardDescription className="text-slate-600">Tender ID, department, budget, and timeline</CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-3">
                  {activeTenders.length === 0 ? (
                    <div className="text-center py-8">
                      <FileText className="h-12 w-12 mx-auto mb-4 text-slate-300" />
                      <p className="text-sm text-slate-500">{t('dashboard.noActiveTenders')}</p>
                    </div>
                  ) : (
                    <>
                      {activeTenders.map((tender) => (
                        <div key={tender.id} className="flex items-center justify-between p-4 rounded-xl border border-slate-200 hover:border-green-300 hover:bg-green-50/50 transition-all duration-200 group">
                          <div className="flex items-center gap-3 flex-1 min-w-0">
                            <div className="p-2 rounded-lg bg-blue-100 group-hover:bg-blue-200 transition-colors">
                              <FileText className="h-5 w-5 text-blue-600" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-sm truncate text-slate-800">{tender.filename}</p>
                              <p className="text-xs text-slate-500 mt-1">{tender.document_type}</p>
                            </div>
                          </div>
                          <Badge className="bg-gradient-to-r from-green-500 to-emerald-600 text-white border-0 shadow-sm">
                            {t('dashboard.active')}
                          </Badge>
                        </div>
                      ))}
                      <Button asChild variant="outline" className="w-full mt-4 border-2 hover:bg-slate-50 hover:border-slate-300 transition-all">
                        <Link to="/documents" className="flex items-center justify-center">
                          {t('dashboard.viewAll')} ({dashboardData.totalTenders}) <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                      </Button>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Bid Evaluation Status */}
            <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
              <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50 border-b">
                <CardTitle className="text-xl font-bold text-slate-800">{t('dashboard.bidEvaluationStatus')}</CardTitle>
                <CardDescription className="text-slate-600">{t('dashboard.bidEvaluationStatusDesc')}</CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-3">
                  {evaluationStatus.length === 0 ? (
                    <div className="text-center py-8">
                      <BarChart3 className="h-12 w-12 mx-auto mb-4 text-slate-300" />
                      <p className="text-sm text-slate-500">{t('dashboard.noEvaluationsInProgress')}</p>
                    </div>
                  ) : (
                    <>
                      {evaluationStatus.map((evalItem) => (
                        <div key={evalItem.document_id} className="p-4 rounded-xl border border-slate-200 hover:border-purple-300 hover:bg-purple-50/50 transition-all duration-200">
                          <div className="flex items-center gap-2 mb-3">
                            <div className="p-2 rounded-lg bg-purple-100">
                              <FileText className="h-4 w-4 text-purple-600" />
                            </div>
                            <p className="font-semibold text-sm text-slate-800">{evalItem.vendorName || 'Unknown Vendor'}</p>
                          </div>
                          <div className="space-y-3">
                            <div>
                              <div className="flex justify-between text-xs mb-2">
                                <span className="font-medium text-slate-600">{t('dashboard.tenderRank')}</span>
                                <span className="font-bold text-slate-800">{evalItem.tenderRank}/100</span>
                              </div>
                              <Progress value={evalItem.tenderRank} className="h-2.5 bg-slate-100" />
                            </div>
                            <div>
                              <div className="flex justify-between text-xs mb-2">
                                <span className="font-medium text-slate-600">{t('dashboard.evaluation')}</span>
                                <span className="font-bold text-slate-800">{evalItem.evaluationProgress}/100</span>
                              </div>
                              <Progress value={evalItem.evaluationProgress} className="h-2.5 bg-slate-100" />
                            </div>
                          </div>
                        </div>
                      ))}
                      <Button asChild variant="outline" className="w-full mt-4 border-2 hover:bg-slate-50 hover:border-slate-300 transition-all">
                        <Link to="/evaluation" className="flex items-center justify-center">
                          {t('dashboard.viewAll')} ({dashboardData.pendingEvaluations + dashboardData.completedEvaluations}) <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                      </Button>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Documents & Pending Approvals */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* Recent Documents */}
            <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
              <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b">
                <CardTitle className="text-xl font-bold text-slate-800">{t('dashboard.recentDocuments')}</CardTitle>
                <CardDescription className="text-slate-600">{t('dashboard.recentDocumentsDesc')}</CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-3">
                  {recentDocuments.length === 0 ? (
                    <div className="text-center py-8">
                      <FileText className="h-12 w-12 mx-auto mb-4 text-slate-300" />
                      <p className="text-sm text-slate-500">{t('dashboard.noRecentDocuments')}</p>
                    </div>
                  ) : (
                    recentDocuments.map((doc) => (
                      <div key={doc.id} className="flex items-center justify-between p-4 rounded-xl border border-slate-200 hover:border-blue-300 hover:bg-blue-50/50 transition-all duration-200 group">
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <div className="p-2 rounded-lg bg-blue-100 group-hover:bg-blue-200 transition-colors">
                            <FileText className="h-5 w-5 text-blue-600 flex-shrink-0" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-sm truncate text-slate-800">{doc.filename}</p>
                            <p className="text-xs text-slate-500 mt-1">
                              {new Date(doc.created_at).toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric'
                              })}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {doc.complianceScore !== undefined && (
                            <Badge
                              variant="outline"
                              className={`font-bold ${doc.complianceScore >= 80 ? 'border-green-500 text-green-700 bg-green-50' :
                                doc.complianceScore >= 60 ? 'border-yellow-500 text-yellow-700 bg-yellow-50' :
                                  'border-red-500 text-red-700 bg-red-50'
                                }`}
                            >
                              {doc.complianceScore}%
                            </Badge>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => navigate(`/documents`)}
                            className="border-2 hover:bg-blue-50 hover:border-blue-300"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Pending Approvals */}
            <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
              <CardHeader className="bg-gradient-to-r from-orange-50 to-amber-50 border-b">
                <CardTitle className="text-xl font-bold text-slate-800">{t('dashboard.pendingApprovals')}</CardTitle>
                <CardDescription className="text-slate-600">{t('dashboard.pendingApprovalsDesc')}</CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-3">
                  {pendingApprovals.length === 0 ? (
                    <div className="flex items-center gap-3 p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-200">
                      <div className="p-2 rounded-lg bg-green-100">
                        <CheckCircle className="h-5 w-5 text-green-600" />
                      </div>
                      <p className="text-sm font-semibold text-green-900">{t('dashboard.allApproved')}</p>
                    </div>
                  ) : (
                    <>
                      {pendingApprovals.map((approval) => (
                        <div key={approval.document_id} className="p-4 rounded-xl border-2 border-orange-300 bg-gradient-to-r from-orange-50 to-amber-50 hover:from-orange-100 hover:to-amber-100 transition-all duration-200">
                          <div className="flex items-center gap-2 mb-3">
                            <div className="p-2 rounded-lg bg-orange-100">
                              <AlertTriangle className="h-4 w-4 text-orange-600" />
                            </div>
                            <p className="font-semibold text-sm text-slate-800">{approval.vendorName || 'Unknown Vendor'}</p>
                          </div>
                          <div className="space-y-3">
                            <div>
                              <div className="flex justify-between text-xs mb-2">
                                <span className="font-medium text-slate-600">{t('dashboard.tenderRank')}</span>
                                <span className="font-bold text-slate-800">{approval.tenderRank}/100</span>
                              </div>
                              <Progress value={approval.tenderRank} className="h-2.5 bg-orange-100" />
                            </div>
                            <div>
                              <div className="flex justify-between text-xs mb-2">
                                <span className="font-medium text-slate-600">{t('dashboard.evaluation')}</span>
                                <span className="font-bold text-slate-800">{approval.evaluationProgress}/100</span>
                              </div>
                              <Progress value={approval.evaluationProgress} className="h-2.5 bg-orange-100" />
                            </div>
                          </div>
                        </div>
                      ))}
                      <Button asChild variant="outline" className="w-full mt-4 border-2 border-orange-300 hover:bg-orange-50 hover:border-orange-400 transition-all">
                        <Link to="/evaluation" className="flex items-center justify-center">
                          {t('dashboard.viewAll')} ({pendingApprovals.length}) <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                      </Button>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Budget Status */}
          <Card className="border-0 shadow-lg bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-50">
            <CardHeader className="bg-white/50 border-b">
              <CardTitle className="text-xl font-bold text-slate-800">{t('dashboard.budgetStatus')}</CardTitle>
              <CardDescription className="text-slate-600">{t('dashboard.budgetStatusDesc')}</CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="p-4 rounded-xl bg-white/80 backdrop-blur-sm border border-purple-200 shadow-sm">
                    <p className="text-sm font-medium text-slate-600 mb-2">{t('dashboard.totalAllocation')}</p>
                    <p className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
                      ₹{dashboardData.totalBudget.toFixed(2)} Cr
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-white/80 backdrop-blur-sm border border-blue-200 shadow-sm">
                    <p className="text-sm font-medium text-slate-600 mb-2">{t('dashboard.estimatedSpend')}</p>
                    <p className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
                      ₹{dashboardData.allocatedBudget.toFixed(2)} Cr
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-white/80 backdrop-blur-sm border border-green-200 shadow-sm">
                    <p className="text-sm font-medium text-slate-600 mb-2">{t('dashboard.remaining')}</p>
                    <p className="text-3xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                      {dashboardData.totalBudget > 0
                        ? ((dashboardData.remainingBudget / dashboardData.totalBudget) * 100).toFixed(1)
                        : 0}%
                    </p>
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-white/80 backdrop-blur-sm border border-slate-200">
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-semibold text-slate-700">{t('dashboard.budgetUtilization')}</span>
                    <span className="text-sm font-bold text-slate-800">
                      {dashboardData.totalBudget > 0
                        ? ((dashboardData.allocatedBudget / dashboardData.totalBudget) * 100).toFixed(1)
                        : 0}%
                    </span>
                  </div>
                  <Progress
                    value={dashboardData.totalBudget > 0
                      ? (dashboardData.allocatedBudget / dashboardData.totalBudget) * 100
                      : 0}
                    className="h-4 bg-slate-100"
                  />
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

export default Dashboard;
