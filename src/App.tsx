import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Dashboard from "./pages/Dashboard";
import Documents from "./pages/Documents";
import Upload from "./pages/Upload";
import Evaluation from "./pages/Evaluation";
import Audit from "./pages/Audit";
import Draft from "./pages/Draft";
import Compare from "./pages/Compare";
import NotFound from "./pages/NotFound";
import Login from "./pages/Login";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import Amendment from "./pages/Amendment";
import AmendmentDemo from "./pages/AmendmentDemo";
import GOResources from "./pages/GOResources";
import UpcomingAuctions from "./pages/UpcomingAuctions";
import BidEvaluationFlow from "./pages/BidEvaluationFlow";
import Users from "./pages/Users";
import Settings from "./pages/Settings";
import Reports from "./pages/Reports";
import FinancialEvaluation from "./pages/FinancialEvaluation";

import TestDatabase from "./TestDatabase";
import TestLogin from "./TestLogin";
import ChatBot from "./components/ChatBot";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <ChatBot />
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/documents" element={<Documents />} />
          <Route path="/upload" element={<Upload />} />
          <Route path="/evaluation" element={<Evaluation />} />
          <Route path="/audit" element={<Audit />} />
          <Route path="/draft" element={<Draft />} />
          <Route path="/compare" element={<Compare />} />
          <Route path="/admin-login" element={<AdminLogin />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/amendment" element={<Amendment />} />
          <Route path="/amendment-demo" element={<AmendmentDemo />} />
          <Route path="/go-resources" element={<GOResources />} />
          <Route path="/upcoming-auctions" element={<UpcomingAuctions />} />
          <Route path="/bid-evaluation-flow" element={<BidEvaluationFlow />} />
          <Route path="/test-database" element={<TestDatabase />} />
          <Route path="/test-login" element={<TestLogin />} />
          <Route path="/users" element={<Users />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/financial-evaluation" element={<FinancialEvaluation />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
