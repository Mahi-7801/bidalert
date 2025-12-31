import { useState, useEffect } from "react";
import { Upload, FileText, CheckCircle, Calculator, DollarSign, TrendingUp, Info, AlertCircle, Loader2, ArrowUpDown, ChevronRight, Plus, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import Header from "@/components/layout/Header";

interface FinancialBidder {
    id: string;
    name: string;
    baseQuote: number;
    gstRate: number;
    tdsRate: number;
    cessRate: number;
    netValue: number;
    rank?: number;
}

import { useSearchParams } from "react-router-dom";

const FinancialEvaluation = () => {
    const [searchParams] = useSearchParams();
    const [file, setFile] = useState<File | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [bidderName, setBidderName] = useState("");
    const [registerType, setRegisterType] = useState("");
    const [baseQuote, setBaseQuote] = useState(0);
    const [gstRate, setGstRate] = useState(10); // Default to 10% as requested
    const [tdsRate, setTdsRate] = useState(1);
    const [cessRate, setCessRate] = useState(2);

    useEffect(() => {
        const paramName = searchParams.get('bidder_name');
        const paramType = searchParams.get('register_type');

        if (paramName) {
            setBidderName(paramName);
            if (paramType) setRegisterType(paramType);

            toast.info("Bidder details auto-loaded", {
                description: `Ready to evaluate financial quote for: ${paramName}`
            });
        }
    }, [searchParams]);

    const [bidders, setBidders] = useState<FinancialBidder[]>([]);

    const calculateNetValue = (base: number, gst: number, tds: number, cess: number) => {
        const gstAmt = (base * gst) / 100;
        const tdsAmt = (base * tds) / 100;
        const cessAmt = (base * cess) / 100;
        return base + gstAmt - tdsAmt - cessAmt;
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const uploadedFile = e.target.files[0];
            setFile(uploadedFile);

            if (!bidderName) {
                const name = uploadedFile.name.split('.')[0].replace(/_/g, ' ');
                setBidderName(name.charAt(0).toUpperCase() + name.slice(1));
            }

            setIsProcessing(true);
            const formData = new FormData();
            formData.append("file", uploadedFile);

            try {
                const response = await fetch("http://localhost:8011/api/evaluate-financial-bid", {
                    method: "POST",
                    body: formData,
                });

                if (!response.ok) throw new Error("Failed to extract data");

                const data = await response.json();
                if (data.base_quote > 0) {
                    setBaseQuote(data.base_quote);
                    toast.success(`Successfully extracted Base Quote: ₹${data.base_quote.toLocaleString()}`);
                } else {
                    toast.warning("Could not automatically read base quote. Please enter it manually.");
                }
            } catch (error) {
                console.error(error);
                toast.error("Extraction error. Manual entry required.");
            } finally {
                setIsProcessing(false);
            }
        }
    };

    const addBidder = async () => {
        if (!bidderName || baseQuote <= 0) {
            toast.error("Please provide bidder name and valid base quote");
            return;
        }

        const net = calculateNetValue(baseQuote, gstRate, tdsRate, cessRate);
        const newBidder: FinancialBidder = {
            id: Date.now().toString(),
            name: bidderName,
            baseQuote,
            gstRate,
            tdsRate,
            cessRate,
            netValue: net
        };

        const updatedBidders = [...bidders, newBidder];
        updatedBidders.sort((a, b) => a.netValue - b.netValue);
        const ranked = updatedBidders.map((b, idx) => ({ ...b, rank: idx + 1 }));

        setBidders(ranked);

        // Get the rank of the new bidder
        const currentRank = ranked.find(b => b.id === newBidder.id)?.rank || 0;

        // Save to Database
        try {
            const response = await fetch("http://localhost:8011/api/save-financial-quote", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    financial_eval_id: searchParams.get('financial_eval_id') || "session-1",
                    bidder_name: bidderName,
                    register_type: registerType || "Unknown",
                    bid_id: searchParams.get('bid_id') || `BID-${Date.now()}`,
                    tender_id: searchParams.get('tender_id') || "TDR-DEFAULT",
                    base_quote: baseQuote,
                    gst_rate: gstRate,
                    tds_rate: tdsRate,
                    cess_rate: cessRate,
                    net_value: net,
                    rank: currentRank,
                    status: "Quote Submitted"
                })
            });

            if (response.ok) {
                toast.success(`Saved ${newBidder.name} to database`);
            } else {
                toast.error("Failed to save to database", { description: "Data stored locally only" });
            }
        } catch (err) {
            console.error(err);
            toast.error("Failed to connect to backend", { description: "Data stored locally only" });
        }

        setBidderName("");
        setRegisterType("");
        setBaseQuote(0);
        setFile(null);
        // toast.success(`Added ${newBidder.name} to comparison`); // Already toasted in save callback or we can keep this for local feedback
    };

    return (
        <div className="min-h-screen bg-slate-50">
            <Header />
            <main className="container mx-auto px-4 py-8">
                {/* Sub Navigation Bar */}
                <div className="bg-white border-b border-slate-200 -mx-4 px-4 py-0 flex items-center gap-2 md:gap-6 sticky top-20 z-20 shadow-sm mb-8 overflow-x-auto">
                    <Button variant="ghost" className="text-blue-600 border-b-2 border-blue-600 rounded-none h-14 font-bold px-6 text-sm">
                        Financial Evaluation
                    </Button>
                    <Button variant="ghost" className="text-slate-500 hover:text-blue-600 h-14 px-6 text-sm" onClick={() => window.location.href = '/evaluation'}>
                        Technical Evaluation
                    </Button>
                    <div className="ml-auto flex items-center gap-4">
                        <div className="text-right">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">Evaluation Stage</p>
                            <p className="text-xs font-bold text-blue-600">Stage 2 of 2</p>
                        </div>
                        <div className="h-2 w-32 bg-slate-100 rounded-full overflow-hidden hidden md:block border border-slate-200">
                            <div className="h-full bg-blue-500 w-[100%]"></div>
                        </div>
                    </div>
                </div>

                <div className="flex flex-col gap-10">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                        <div className="animate-in fade-in slide-in-from-left duration-700">
                            <div className="flex items-center gap-2 mb-2 text-blue-600">
                                <Shield className="h-5 w-5" />
                                <span className="text-xs font-bold uppercase tracking-wider">Secure Assessment Module</span>
                            </div>
                            <h1 className="text-3xl md:text-5xl font-black tracking-tight text-slate-900">
                                Financial Bid <span className="text-blue-600">Evaluation</span>
                            </h1>
                            <p className="text-slate-500 text-lg mt-2 max-w-2xl">
                                Automated comparison engine for financial bids with GoAP compliance checks for GST, TDS, and Labour Cess.
                            </p>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                            <Badge variant="outline" className="bg-blue-50 text-blue-600 border-blue-200 px-4 py-1.5 text-sm font-bold shadow-sm">
                                <DollarSign className="h-4 w-4 mr-2" />
                                L1 SELECTION PRIORITY
                            </Badge>
                            <span className="text-[10px] text-slate-400 font-medium italic">Ranking based on Lowest Evaluated Price (L1)</span>
                        </div>
                    </div>

                    {/* Workflow Steps Indicator */}
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
                        {[
                            { icon: Upload, label: "1. Upload BOQ" },
                            { icon: FileText, label: "2. Base Quote" },
                            { icon: Shield, label: "3. GST Verify" },
                            { icon: Calculator, label: "4. TDS/Cess" },
                            { icon: TrendingUp, label: "5. Net Value" },
                            { icon: ArrowUpDown, label: "6. Compare" },
                            { icon: CheckCircle, label: "7. Outcome" }
                        ].map((step, idx) => (
                            <div key={idx} className={`flex flex-col items-center gap-3 p-4 bg-white border rounded-2xl shadow-sm transition-all hover:shadow-md ${idx < 5 ? "border-blue-100 ring-2 ring-blue-50/50" : "border-slate-100 opacity-60"}`}>
                                <div className={`p-3 rounded-xl ${idx < 5 ? "bg-blue-600 text-white shadow-lg shadow-blue-200" : "bg-slate-100 text-slate-400"}`}>
                                    <step.icon className="h-6 w-6" />
                                </div>
                                <span className={`text-[11px] font-black uppercase text-center leading-tight ${idx < 5 ? "text-slate-700" : "text-slate-400"}`}>{step.label}</span>
                            </div>
                        ))}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* LEFT COLUMN: UPLOAD & INPUTS */}
                        <div className="lg:col-span-1 space-y-6">
                            <Card className="border-slate-200 shadow-xl overflow-hidden">
                                <CardHeader className="bg-slate-900 text-white">
                                    <CardTitle className="flex items-center gap-2">
                                        <Plus className="h-5 w-5 text-blue-400" />
                                        Add Bidder Quote
                                    </CardTitle>
                                    <CardDescription className="text-slate-400 text-xs">
                                        Upload BOQ or enter values manually
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="pt-6 space-y-6">
                                    <div className="flex items-center gap-4 border-2 border-dashed rounded-xl p-8 justify-center bg-slate-50 border-slate-300 transition-all hover:bg-slate-100 hover:border-blue-400 relative overflow-hidden group">
                                        <input
                                            type="file"
                                            accept=".pdf,.zip,.xls,.xlsx"
                                            onChange={handleFileUpload}
                                            className="absolute inset-0 opacity-0 cursor-pointer z-10"
                                        />
                                        <div className="flex flex-col items-center gap-2 text-center pointer-events-none group-hover:scale-105 transition-transform duration-300">
                                            {isProcessing ? (
                                                <Loader2 className="h-10 w-10 text-blue-500 animate-spin" />
                                            ) : (
                                                <Upload className="h-10 w-10 text-slate-400 group-hover:text-blue-500 mb-2" />
                                            )}
                                            <span className="font-bold text-slate-700 text-sm">
                                                {file ? file.name : "Upload Financial Bid/BOQ"}
                                            </span>
                                            <span className="text-[10px] text-slate-500">PDF, Excel or ZIP supported</span>
                                        </div>
                                    </div>

                                    <div className="relative text-center my-4">
                                        <div className="absolute inset-0 flex items-center">
                                            <span className="w-full border-t border-slate-200" />
                                        </div>
                                        <div className="relative flex justify-center text-xs uppercase">
                                            <span className="bg-white px-2 text-slate-400 font-bold">Or Enter Manually</span>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <div className="space-y-2">
                                            <div className="flex justify-between items-center">
                                                <Label htmlFor="bidderName" className="text-xs">Bidder Name</Label>
                                                {registerType && (
                                                    <Badge variant="outline" className="text-[10px] py-0 h-4 my-auto">{registerType}</Badge>
                                                )}
                                            </div>
                                            <Input id="bidderName" value={bidderName} onChange={(e) => setBidderName(e.target.value)} placeholder="e.g. ABC Ltd" className="h-10 text-sm shadow-sm" />
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="baseQuote" className="text-xs">Base Amount (₹)</Label>
                                            <div className="relative">
                                                <DollarSign className="absolute left-3 top-2.5 h-5 w-5 text-slate-400" />
                                                <Input id="baseQuote" type="number" value={baseQuote || ""} onChange={(e) => setBaseQuote(parseFloat(e.target.value) || 0)} placeholder="0.00" className="pl-10 h-10 text-base font-mono text-blue-700 font-bold shadow-sm" />
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <Label className="text-xs">GST (%)</Label>
                                                <div className="relative">
                                                    <Input
                                                        type="number"
                                                        value={gstRate}
                                                        onChange={(e) => setGstRate(parseFloat(e.target.value) || 0)}
                                                        className="h-10 text-sm shadow-sm pr-6"
                                                        placeholder="10"
                                                        step="0.1"
                                                    />
                                                    <span className="absolute right-3 top-2.5 text-xs text-slate-400 font-bold">%</span>
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <Label className="text-xs">TDS (%)</Label>
                                                <div className="relative">
                                                    <Input
                                                        type="number"
                                                        value={tdsRate}
                                                        onChange={(e) => setTdsRate(parseFloat(e.target.value) || 0)}
                                                        className="h-10 text-sm shadow-sm pr-6"
                                                        placeholder="1"
                                                        step="0.1"
                                                    />
                                                    <span className="absolute right-3 top-2.5 text-xs text-slate-400 font-bold">%</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="p-4 bg-blue-50/50 border border-blue-100 rounded-xl space-y-2">
                                            <div className="flex justify-between text-xs text-slate-600">
                                                <span>Net Value:</span>
                                                <span className="font-bold text-blue-700">₹{calculateNetValue(baseQuote, gstRate, tdsRate, cessRate).toLocaleString()}</span>
                                            </div>
                                            <div className="text-[9px] text-slate-400 italic">Formula: Base + GST - TDS - Cess(2%)</div>
                                        </div>

                                        <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold h-11 text-sm shadow-md rounded-xl" onClick={addBidder}>
                                            <Calculator className="mr-2 h-4 w-4" /> Add Bidder
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* RIGHT COLUMN: COMPARISON TABLE */}
                        <div className="lg:col-span-2 space-y-6">
                            <Card className="border-slate-200 shadow-xl min-h-[500px]">
                                <CardHeader className="bg-white border-b border-slate-100 flex flex-row items-center justify-between">
                                    <div>
                                        <CardTitle className="text-xl font-bold flex items-center gap-2">
                                            <TrendingUp className="h-5 w-5 text-green-500" /> Comparison Ranking
                                        </CardTitle>
                                        <CardDescription className="text-xs">Dynamic sorting based on Net Evaluated Value</CardDescription>
                                    </div>
                                    {bidders.length > 0 && <Badge className="bg-green-600 px-3 py-1 font-bold">L1: {bidders[0].name}</Badge>}
                                </CardHeader>
                                <CardContent className="p-0">
                                    <Table>
                                        <TableHeader className="bg-slate-50/50">
                                            <TableRow>
                                                <TableHead className="w-[80px] font-bold text-xs uppercase tracking-wider">Rank</TableHead>
                                                <TableHead className="font-bold text-xs uppercase tracking-wider">Bidder</TableHead>
                                                <TableHead className="font-bold text-xs uppercase tracking-wider">Base Quote</TableHead>
                                                <TableHead className="font-bold text-xs uppercase tracking-wider text-right">Net Value</TableHead>
                                                <TableHead className="w-[80px]"></TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {bidders.length === 0 ? (
                                                <TableRow>
                                                    <TableCell colSpan={5} className="h-64 text-center">
                                                        <div className="flex flex-col items-center justify-center text-slate-400 gap-2 opacity-50">
                                                            <DollarSign className="h-10 w-10 mb-2" />
                                                            <p className="font-bold">Waiting for Bidder Data</p>
                                                            <p className="text-xs">Add quotes to see the comparison</p>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ) : (
                                                bidders.map((b) => (
                                                    <TableRow key={b.id} className={b.rank === 1 ? "bg-green-50/50" : ""}>
                                                        <TableCell>
                                                            <div className={`h-8 w-8 rounded-full flex items-center justify-center font-bold text-xs ${b.rank === 1 ? "bg-green-600 text-white" : "bg-slate-100 text-slate-500"}`}>
                                                                {b.rank}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="font-bold text-sm text-slate-800">{b.name}</TableCell>
                                                        <TableCell className="font-mono text-sm">₹{b.baseQuote.toLocaleString()}</TableCell>
                                                        <TableCell className="text-right font-mono font-bold text-sm text-blue-700">₹{b.netValue.toLocaleString()}</TableCell>
                                                        <TableCell>
                                                            <Button variant="ghost" size="sm" className="text-slate-400 hover:text-red-600" onClick={() => setBidders(prev => prev.filter(p => p.id !== b.id))}>&times;</Button>
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                            )}
                                        </TableBody>
                                    </Table>
                                </CardContent>
                            </Card>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <Card className="border-slate-200 shadow-lg bg-white p-6">
                                    <h4 className="text-slate-400 font-bold uppercase text-[10px] tracking-widest mb-1">Financial Score</h4>
                                    <div className="text-4xl font-black text-slate-900">{bidders.length > 0 ? "100.00" : "0.00"}</div>
                                    <p className="text-[10px] text-slate-500 mt-1">L1 Base Comparison</p>
                                </Card>
                                <Button className="h-full bg-slate-900 hover:bg-black text-white rounded-2xl flex flex-col items-center justify-center gap-2 group transition-all">
                                    <ChevronRight className="h-8 w-8 group-hover:translate-x-1 transition-all" />
                                    <span className="font-bold text-sm">Submit Final Report</span>
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default FinancialEvaluation;
