import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { FileText, LogOut, User, Menu, X, Shield, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { localAuth } from "@/services/localAuth";
import { formTemplates } from "@/data/formTemplates";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import LanguageSwitcher from "./LanguageSwitcher";

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const [user, setUser] = useState<any>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedForm, setSelectedForm] = useState<string | null>(null);
  const [openFormDialog, setOpenFormDialog] = useState(false);

  const checkUser = async () => {
    try {
      const { data } = await localAuth.getCurrentUser();
      setUser(data?.user);

      // Derive admin status strictly from the user object if available
      // Officers are also considered "admins" for the purpose of accessing the dashboard
      const role = data?.user?.role?.toLowerCase();
      const isPrivileged = role === 'admin' || role === 'officer';

      setIsAdmin(isPrivileged);

      // Sync localStorage to match reality
      if (isPrivileged) {
        localStorage.setItem("isAdmin", "true");
        // Also ensure userRole is set strictly
        if (role) localStorage.setItem("userRole", role);
      } else {
        localStorage.removeItem("isAdmin");
      }
    } catch (error) {
      console.error("Auth check failed", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkUser();
    const handleStorage = (event: StorageEvent) => {
      if (event.key === "currentUser" || event.key === "isAdmin") {
        checkUser();
      }
    };
    window.addEventListener("storage", handleStorage);
    window.addEventListener("auth-change", checkUser);
    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("auth-change", checkUser);
    };
  }, []);

  const handleSignOut = async () => {
    try {
      await localAuth.signOut();
      setUser(null);
      setIsAdmin(false);
      localStorage.removeItem("isAdmin");
      toast.success('Signed out successfully');
      window.dispatchEvent(new Event("auth-change"));
      navigate("/");
    } catch (error) {
      console.error('Sign out error:', error);
      toast.error('Failed to sign out');
    }
  };

  const navLinks = [
    { to: "/dashboard", label: t('nav.dashboard'), shortLabel: "Dashboard" },
    { to: "/draft", label: t('nav.aiDraft'), shortLabel: "AI Draft" },
    { to: "/upload", label: t('nav.upload'), shortLabel: "Upload" },
    { to: "/amendment", label: t('nav.amendment'), shortLabel: "Amendment" },
    { to: "/evaluation", label: t('nav.evaluation'), shortLabel: "Evaluation" },
    { to: "/financial-evaluation", label: "Financial Eval", shortLabel: "Finance" },
    { to: "/audit", label: t('nav.audit'), shortLabel: "Audit" },
    { to: "/compare", label: "Compare", shortLabel: "Compare" },
    { to: "/go-resources", label: t('nav.gos'), shortLabel: "GO's" },
    { to: "/users", label: "Users", shortLabel: "Users" },
    { to: "/upcoming-auctions", label: t('nav.upcomingAuctions'), shortLabel: "Auctions" },
    { to: "/settings", label: "Settings", shortLabel: "Settings" },
  ];

  const formsList = [
    { name: "Form 3A", desc: t('forms.3a') },
    { name: "Form 3B", desc: t('forms.3b') },
    { name: "Form 3C", desc: t('forms.3c') },
    { name: "Form 3D", desc: t('forms.3d') },
    { name: "Form 3E", desc: t('forms.3e') },
    { name: "Form 3F", desc: t('forms.3f') },
    { name: "Form 3G", desc: t('forms.3g') },
    { name: "Form 3H", desc: t('forms.3h') },
    { name: "Form 3I", desc: t('forms.3i') },
    { name: "Form 3J", desc: t('forms.3j') },
    { name: "Form 3K", desc: t('forms.3k') },
    { name: "Form 3L", desc: t('forms.3l') },
    { name: "Form 3M", desc: t('forms.3m') },
    { name: "Form 3N", desc: t('forms.3n') },
    { name: "Form 3O", desc: t('forms.3o') },
    { name: "Form 3P", desc: t('forms.3p') },
    { name: "Form 3Q", desc: t('forms.3q') },
    { name: "Form 4A", desc: t('forms.4a') },
    { name: "Form 4B", desc: t('forms.4b') },
  ];

  const getIsOfficer = () => {
    const storedUserStr = localStorage.getItem("currentUser");
    const storedUser = storedUserStr ? JSON.parse(storedUserStr) : null;
    const email = (user?.email || storedUser?.email || '').toLowerCase();
    const username = (user?.username || storedUser?.username || storedUser?.id || '').toLowerCase();
    let role = (user?.role || localStorage.getItem("userRole") || storedUser?.role || '').toLowerCase();

    if (username.includes('bidalert') || email.includes('bidalert') || username.includes('officer')) {
      return true;
    }
    return role === 'officer';
  };

  const isOfficer = getIsOfficer();

  if (loading) {
    return <div className="h-16 w-full border-b bg-background/95 backdrop-blur"></div>;
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center px-2 sm:px-4 gap-2">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 mr-2 sm:mr-6 flex-shrink-0">
          <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
            <FileText className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="hidden font-bold sm:inline-block text-lg">
            BidAnalyzer AI
          </span>
        </Link>

        {/* Desktop Navigation */}
        {(user || isAdmin) && (
          <nav className="hidden lg:flex items-center gap-4">
            {navLinks.filter(link => {
              // 1. Strict Officer Check using centralized logic
              if (isOfficer) {
                const allowedForOfficer = ["/dashboard", "/audit", "/settings", "/financial-evaluation", "/compare"];
                return allowedForOfficer.includes(link.to);
              }

              // 2. Admin Check
              const role = (user?.role || localStorage.getItem("userRole") || '').toLowerCase();
              const isAdminUser = isAdmin || role === 'admin';
              if (isAdminUser) return true;

              // 3. Default Bidder/User Restrictions
              // Hide admin/officer-specific pages for regular users
              return !["/users", "/settings", "/audit"].includes(link.to);
            }).map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`text-sm font-medium transition-colors hover:text-primary ${location.pathname === link.to
                  ? "text-foreground"
                  : "text-muted-foreground"
                  }`}
              >
                {link.label}
              </Link>
            ))}

            {/* Forms Dropdown - Hide for Officers */}
            {!isOfficer && (
              <DropdownMenu>
                <DropdownMenuTrigger className="flex items-center gap-1 text-sm font-medium text-muted-foreground transition-colors hover:text-primary outline-none">
                  {t('nav.forms')} <ChevronDown className="h-4 w-4" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-72 max-h-[80vh] overflow-y-auto">
                  <DropdownMenuLabel>{t('forms.title')}</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {formsList.map((form) => (
                    <DropdownMenuItem
                      key={form.name}
                      className="cursor-pointer"
                      onClick={() => {
                        setSelectedForm(form.name);
                        setOpenFormDialog(true);
                      }}
                    >
                      <FileText className="mr-2 h-4 w-4 text-muted-foreground" />
                      <div className="flex flex-col">
                        <span className="font-medium">{form.name}</span>
                        <span className="text-xs text-muted-foreground">{form.desc}</span>
                      </div>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </nav>
        )}

        <div className="flex-1" />

        <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
          <LanguageSwitcher />
        </div>

        {/* User Menu or Auth Buttons */}
        {user ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-10 w-10 rounded-full flex-shrink-0">
                <Avatar className="h-10 w-10">
                  <AvatarFallback className="bg-primary text-primary-foreground">
                    {user?.email?.[0]?.toUpperCase() || 'U'}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">
                    {user?.full_name || user?.email || 'User'}
                  </p>
                  <p className="text-xs leading-none text-muted-foreground">
                    {user?.email}
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => navigate('/dashboard')}>
                <User className="mr-2 h-4 w-4" />
                <span>Dashboard</span>
              </DropdownMenuItem>
              {isAdmin && (
                <DropdownMenuItem onClick={() => navigate('/admin')}>
                  <Shield className="mr-2 h-4 w-4" />
                  <span>Admin Panel</span>
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleSignOut}>
                <LogOut className="mr-2 h-4 w-4" />
                <span>Sign out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
            {!isAdmin ? (
              <>
                <Button variant="ghost" size="sm" asChild className="hidden sm:flex">
                  <Link to="/login">Sign In</Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-1 border-blue-600 text-blue-700 hover:bg-blue-50 px-2 sm:px-3"
                >
                  <Link to="/admin-login">
                    <Shield className="h-4 w-4 flex-shrink-0" />
                    <span className="hidden xs:inline sm:inline">Admin</span>
                  </Link>
                </Button>
              </>
            ) : (
              <div className="flex items-center gap-1 sm:gap-2">
                <Button
                  asChild
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-1 border-blue-600 text-blue-700 hover:bg-blue-50 px-2 sm:px-3"
                >
                  <Link to="/admin">
                    <Shield className="h-4 w-4 flex-shrink-0" />
                    <span className="hidden xs:inline">{t('nav.adminPanel')}</span>
                  </Link>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-red-600 hover:text-red-700 px-2 sm:px-3"
                  onClick={handleSignOut}
                >
                  <span className="hidden sm:inline">{t('nav.logoutAdmin')}</span>
                  <LogOut className="h-4 w-4 sm:hidden" />
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Mobile Menu Toggle */}
        {(user || isAdmin) && (
          <Button
            variant="ghost"
            size="sm"
            className="ml-1 lg:hidden flex-shrink-0"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        )}
      </div>

      {/* Mobile Navigation */}
      {(user || isAdmin) && mobileMenuOpen && (
        <div className="lg:hidden border-t">
          <nav className="container px-4 py-4 space-y-2">
            {navLinks.filter(link => {
              // 1. Strict Officer Check using centralized logic
              if (isOfficer) {
                const allowedForOfficer = ["/dashboard", "/audit", "/settings", "/financial-evaluation", "/compare"];
                return allowedForOfficer.includes(link.to);
              }

              // 2. Admin Check
              const role = (user?.role || localStorage.getItem("userRole") || '').toLowerCase();
              const isAdminUser = isAdmin || role === 'admin';
              if (isAdminUser) return true;

              // 3. Default Bidder/User Restrictions
              // Hide admin/officer-specific pages for regular users
              return !["/users", "/settings", "/audit"].includes(link.to);
            }).map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-4 py-2 text-sm font-medium transition-colors rounded-md ${location.pathname === link.to
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                  }`}
              >
                {link.label}
              </Link>
            ))}

            {/* Mobile Forms - Hide for Officers */}
            {/* Mobile Forms - Hide for Officers */}
            {!isOfficer && (
              <DropdownMenu>
                <DropdownMenuTrigger className="flex w-full items-center justify-between px-4 py-3 text-sm font-medium transition-colors hover:bg-muted text-muted-foreground hover:text-foreground outline-none rounded-md">
                  {t('forms.label')} <ChevronDown className="h-4 w-4" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-[85vw] max-w-[350px] max-h-[50vh] overflow-y-auto">
                  <DropdownMenuLabel>{t('forms.title')}</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {formsList.map((form) => (
                    <DropdownMenuItem
                      key={form.name}
                      className="cursor-pointer"
                      onClick={() => {
                        setSelectedForm(form.name);
                        setOpenFormDialog(true);
                        setMobileMenuOpen(false);
                      }}
                    >
                      <FileText className="mr-2 h-4 w-4 text-muted-foreground" />
                      <div className="flex flex-col">
                        <span className="font-medium">{form.name}</span>
                        <span className="text-xs text-muted-foreground">{form.desc}</span>
                      </div>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </nav>
        </div>
      )}

      {/* Form Template Dialog */}
      <Dialog open={openFormDialog} onOpenChange={setOpenFormDialog}>
        <DialogContent className="max-w-3xl max-h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>{t('forms.selectedTemplate')}: {selectedForm}</DialogTitle>
            <DialogDescription>
              {t('forms.desc')} {selectedForm}. {t('forms.copyInstruction')}
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="flex-1 mt-4 p-4 border rounded-md bg-muted/30">
            <pre className="text-sm font-mono whitespace-pre-wrap">
              {selectedForm && (formTemplates[selectedForm] || "Template content not available.")}
            </pre>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </header>
  );
};

export default Header;

