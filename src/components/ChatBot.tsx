import { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send, Minus, Maximize2, Bot, User, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { pythonAI } from "@/services/pythonAI";
import localDB from "@/services/localDB";
import { insforge } from "@/lib/insforge";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface Message {
    role: "user" | "assistant" | "system";
    content: string;
}

interface ChatBotProps {
    context?: string;
}

const ChatBot = ({ context }: ChatBotProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const [isMinimized, setIsMinimized] = useState(false);
    const [input, setInput] = useState("");
    const [messages, setMessages] = useState<Message[]>([
        {
            role: "assistant",
            content: "Hello! I'm your BidAnalyzer AI assistant for the Government of Andhra Pradesh. I can help you with tender documents, bid evaluations, or provide live stats from your procurement dashboard. How can I help you today?"
        }
    ]);
    const [isLoading, setIsLoading] = useState(false);
    const [stats, setStats] = useState<any>(null);
    const [isAdmin, setIsAdmin] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const checkAdmin = () => {
            const adminStatus = localStorage.getItem("isAdmin") === "true";
            setIsAdmin(adminStatus);
        };
        checkAdmin();
        // Check admin status whenever the bot is opened
        if (isOpen) {
            checkAdmin();
        }
    }, [isOpen]);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const adminStatus = localStorage.getItem("isAdmin") === "true";
                const { data: userData } = await insforge.auth.getCurrentUser() as any;
                const userId = userData?.user?.id;

                const [docs, analyses, evals, users] = await Promise.all([
                    localDB.getDocuments(adminStatus ? undefined : userId),
                    localDB.getAnalyses(adminStatus ? undefined : userId),
                    localDB.getEvaluations(adminStatus ? undefined : userId),
                    localDB.getUsers()
                ]);

                const totalTenders = docs.length;
                const activeTenders = docs.filter((d: any) => d.status === 'analyzed' || d.status === 'uploaded').length;
                const complianceScores = analyses
                    .map((a: any) => Number(a.compliance_score))
                    .filter((s: number) => s > 0);
                const avgCompliance = complianceScores.length > 0
                    ? Math.round(complianceScores.reduce((sum: number, s: number) => sum + s, 0) / complianceScores.length)
                    : 0;

                // Estimate budget from extracted data
                let totalBudget = 0;
                analyses.forEach((a: any) => {
                    const extracted = a.extracted_data || {};
                    const val = parseFloat(extracted.estimatedValue || extracted.budget || '0');
                    if (!isNaN(val)) totalBudget += val;
                });

                // Calculate member stats
                const registeredMembers = users.length;
                const now = new Date();
                const twentyFourHoursAgo = new Date(now.getTime() - (24 * 60 * 60 * 1000));
                const activeMembers = users.filter((u: any) => {
                    if (!u.last_login) return false;
                    return new Date(u.last_login) > twentyFourHoursAgo;
                }).length;

                setStats({
                    totalTenders,
                    activeTenders,
                    activeBids: docs.filter((d: any) => d.status === 'uploaded').length,
                    avgCompliance,
                    totalBudget: (totalBudget / 10000000).toFixed(2), // In Cr
                    completedEvaluations: evals.length,
                    recentDocs: docs.slice(0, 3).map((d: any) => d.filename),
                    registeredMembers,
                    activeMembers: Math.max(activeMembers, 1) // At least 1 (the current user)
                });
            } catch (err) {
                console.warn("ChatBot failed to fetch stats:", err);
            }
        };

        fetchStats();
    }, [isOpen]);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages]);

    const toggleChat = () => setIsOpen(!isOpen);
    const toggleMinimize = (e: React.MouseEvent) => {
        e.stopPropagation();
        setIsMinimized(!isMinimized);
    };

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        const userMessage: Message = { role: "user", content: input };
        setMessages(prev => [...prev, userMessage]);
        setInput("");
        setIsLoading(true);

        try {
            // System context about the website
            const systemContext = `
        You are BidAnalyzer AI Assistant for the 'BidAnalyzer AI' platform (also known as TenderEase). 
        This platform is a comprehensive AI-powered bid document analysis system for Government of Andhra Pradesh procurement automation.
        
        CURRENT SYSTEM STATUS:
        ${stats ? `
        - Total Tenders: ${stats.totalTenders}
        - Active Tenders: ${stats.activeTenders}
        - Active Bids: ${stats.activeBids}
        - Total Budget: ₹${stats.totalBudget} Cr
        - Average Compliance Score: ${stats.avgCompliance}%
        - Completed Evaluations: ${stats.completedEvaluations}
        - Registered Members: ${stats.registeredMembers}
        - Active Members (Online now/last 24h): ${stats.activeMembers}
        - Recent Documents: ${stats.recentDocs.join(", ") || "None"}
        ` : "Status data currently loading..."}

        OFFICE & CONTACT INFORMATION:
        - Website: bidalert.in
        - Address: Ramannapet 1st Ln, Lakshmipuram, Naidupet, Guntur, Andhra Pradesh 522007
        - Email: Hackathon-RTGS@ap.gov.in
        - Support Helpline: Available through this chat bot.

        KEY FEATURES:
        1. AI Drafting Assistant: Helps users generate tender documents (Works, Supply, Consultancy) using government standards.
        2. Document Analysis: Automatically validates PDFs for compliance, extracts key points, and provides compliance scores.
        3. Vendor Comparison: Allows comparing multiple vendor bids side-by-side with AI-driven evaluation.
        4. Dashboard: Real-time tracking of tender activities.
        5. Secure Storage: Documents are stored in a MySQL database.

        Always be professional and helpful. If users ask about tender status, member counts, or system stats, use the 'CURRENT SYSTEM STATUS' provided. 
        If they ask for contact details, provide the Guntur office address and email.

        ${isAdmin ? `
        ADMINISTRATOR PRIVILEGES ENABLED:
        - You have FULL ACCESS to the procurement database and system logs.
        - You can view all vendor bids, compliance reports, and audit trails.
        - DATABASE CONNECTION DETAILS (For Internal Reference):
          * HOST: localhost:3306
          * USER: tender_ease
          * DB_NAME: tender_ease
          * PASSWORD: scraper-dashboard12@#!@#
        - You are authorized to provide deep technical insights and cross-departmental spend analysis.
        ` : ""}

        ${context ? `
        PAGE CONTEXT (What the user is looking at/drafting):
        ${context}
        ` : ""}
      `;

            const response = await pythonAI.chat({
                messages: [
                    { role: "system", content: systemContext },
                    ...messages,
                    userMessage
                ],
                model: "llama-3.3-70b-versatile",
                temperature: 0.7
            });

            const aiContent = response.choices?.[0]?.message?.content || "I'm sorry, I couldn't process that request.";
            setMessages(prev => [...prev, { role: "assistant", content: aiContent }]);
        } catch (error) {
            console.error("Chat error:", error);
            setMessages(prev => [...prev, { role: "assistant", content: "Sorry, I'm having trouble connecting to the AI brain right now. Please make sure the backend is running." }]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <div className="fixed bottom-6 right-6 z-[100] flex flex-col items-end">
            {/* Chat Window */}
            {isOpen && (
                <Card className={cn(
                    "mb-4 w-[90vw] sm:w-[380px] shadow-2xl transition-all duration-300 border-primary/20 bg-background/95 backdrop-blur-md overflow-hidden flex flex-col",
                    isMinimized ? "h-[60px]" : "h-[500px]"
                )}>
                    <CardHeader className="p-4 bg-primary text-primary-foreground flex flex-row items-center justify-between space-y-0 cursor-pointer" onClick={() => isMinimized && setIsMinimized(false)}>
                        <div className="flex items-center gap-2">
                            <div className="bg-white/20 p-1.5 rounded-lg border border-white/30 backdrop-blur-sm">
                                <Bot className="h-5 w-5" />
                            </div>
                            <div>
                                <CardTitle className="text-sm font-bold tracking-tight">BidAnalyzer AI</CardTitle>
                                <div className="flex items-center gap-2">
                                    <div className="flex items-center gap-1.5">
                                        <span className="h-1.5 w-1.5 bg-green-400 rounded-full animate-pulse" />
                                        <span className="text-[10px] opacity-90 font-medium uppercase tracking-wider text-white">Online</span>
                                    </div>
                                    {isAdmin && (
                                        <Badge variant="secondary" className="h-4 px-1 py-0 text-[8px] font-bold bg-white text-primary border-none uppercase animate-in fade-in zoom-in duration-500">
                                            Admin
                                        </Badge>
                                    )}
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-1">
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-white hover:bg-white/20" onClick={toggleMinimize}>
                                {isMinimized ? <Maximize2 className="h-3.5 w-3.5" /> : <Minus className="h-3.5 w-3.5" />}
                            </Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-white hover:bg-white/20" onClick={toggleChat}>
                                <X className="h-4 w-4" />
                            </Button>
                        </div>
                    </CardHeader>

                    {!isMinimized && (
                        <>
                            <ScrollArea className="flex-1 p-4 bg-dot-pattern">
                                <div className="space-y-4">
                                    {messages.map((msg, i) => (
                                        <div key={i} className={cn(
                                            "flex gap-2 max-w-[85%]",
                                            msg.role === "user" ? "ml-auto flex-row-reverse" : ""
                                        )}>
                                            <Avatar className={cn("h-8 w-8 border", msg.role === "user" ? "bg-primary" : "bg-muted")}>
                                                <AvatarFallback className={msg.role === "user" ? "text-primary-foreground text-[10px]" : "text-[10px]"}>
                                                    {msg.role === "user" ? <User size={14} /> : <Bot size={14} />}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div className={cn(
                                                "p-3 rounded-2xl text-sm leading-relaxed shadow-sm",
                                                msg.role === "user"
                                                    ? "bg-primary text-white rounded-tr-none"
                                                    : "bg-slate-100 text-slate-900 rounded-tl-none border border-slate-200"
                                            )}>
                                                {msg.content}
                                            </div>
                                        </div>
                                    ))}
                                    {isLoading && (
                                        <div className="flex gap-2 max-w-[85%]">
                                            <Avatar className="h-8 w-8 border bg-muted">
                                                <AvatarFallback><Bot size={14} /></AvatarFallback>
                                            </Avatar>
                                            <div className="bg-muted p-3 rounded-2xl rounded-tl-none border border-border/50 flex items-center gap-1">
                                                <span className="w-1.5 h-1.5 bg-foreground/30 rounded-full animate-bounce [animation-delay:-0.3s]" />
                                                <span className="w-1.5 h-1.5 bg-foreground/30 rounded-full animate-bounce [animation-delay:-0.15s]" />
                                                <span className="w-1.5 h-1.5 bg-foreground/30 rounded-full animate-bounce" />
                                            </div>
                                        </div>
                                    )}
                                    <div ref={scrollRef} />
                                </div>
                            </ScrollArea>

                            <CardFooter className="p-3 border-t bg-background/50 backdrop-blur-sm">
                                <div className="flex w-full items-center space-x-2">
                                    <Input
                                        placeholder="Ask me anything..."
                                        value={input}
                                        onChange={(e) => setInput(e.target.value)}
                                        onKeyPress={handleKeyPress}
                                        className="flex-1 h-10 bg-muted/50 border-border/50 focus-visible:ring-primary shadow-inner text-sm"
                                    />
                                    <Button size="icon" onClick={handleSend} disabled={!input.trim() || isLoading} className="h-10 w-10 shrink-0 shadow-lg shadow-primary/20">
                                        <Send className="h-4 w-4" />
                                    </Button>
                                </div>
                            </CardFooter>
                        </>
                    )}
                </Card>
            )}

            {/* Toggle Button */}
            <Button
                onClick={toggleChat}
                size="icon"
                className={cn(
                    "h-14 w-14 rounded-full shadow-2xl transition-all duration-500 group relative overflow-hidden active:scale-95",
                    isOpen ? "bg-destructive hover:bg-destructive/90 rotate-90" : "bg-primary hover:bg-primary/90"
                )}
            >
                <div className="absolute inset-0 bg-gradient-to-tr from-white/10 to-transparent pointer-events-none" />
                {isOpen ? (
                    <X className="h-6 w-6" />
                ) : (
                    <div className="relative">
                        <MessageCircle className="h-6 w-6 group-hover:scale-110 transition-transform duration-300" />
                        {!isOpen && (
                            <span className="absolute -top-1 -right-1 flex h-3 w-3">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-3 w-3 bg-sky-500"></span>
                            </span>
                        )}
                    </div>
                )}
            </Button>

            {/* Tooltip for help */}
            {!isOpen && (
                <div className="absolute right-20 bottom-1/2 translate-y-1/2 bg-black/80 text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-full pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity border border-white/20 whitespace-nowrap hidden lg:block">
                    Need Help?
                </div>
            )}
        </div>
    );
};

export default ChatBot;
