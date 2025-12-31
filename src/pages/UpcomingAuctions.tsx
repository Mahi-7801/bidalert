import { useState } from "react";
import { useTranslation } from "react-i18next";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, ExternalLink, Calendar, Info, Clock, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const UpcomingAuctions = () => {
    const { t } = useTranslation();
    const [searchQuery, setSearchQuery] = useState("");

    const auctionData = [
        {
            id: "25346",
            type: "Forward Auction",
            department: "MUNICIPAL ADMINISTRATION AND URBAN DEVELOPMENT",
            description: "AHUDA Sri Sathya Sai District for Sale of vacant plots in NTR MIG layout at Kunuthuru Phase I, Dharmavaram developed layouts of AHUDA Anantapuramu",
            start: "2025-12-29 11:00:00",
            end: "2025-12-29 17:00:00",
            link: "https://konugolu.ap.gov.in/loginform.do"
        },
        {
            id: "25378",
            type: "Forward Auction",
            department: "MUNICIPAL ADMINISTRATION AND URBAN DEVELOPMENT",
            description: "AHUDA Sri Sathya Sai District for Sale of vacant plots in NTR MIG layout at Kunuthuru Phase II, Dharmavaram developed layouts of AHUDA Anantapuramu",
            start: "2025-12-29 11:00:00",
            end: "2025-12-29 17:00:00",
            link: "https://konugolu.ap.gov.in/loginform.do"
        },
        {
            id: "25396",
            type: "Forward Auction",
            department: "MUNICIPALITIES ANDHRA PRADESH",
            description: "Sale of vacant plots at IDSMT layout at Bapuji Nagar, Kavali, SPSR Nellore",
            start: "2026-01-06 09:00:00",
            end: "2026-01-06 17:00:00",
            link: "https://konugolu.ap.gov.in/loginform.do"
        },
        {
            id: "25403",
            type: "Forward Auction",
            department: "TIRUMALA TIRUPATI DEVASTHANAM",
            description: "e-Auction for sale of different varieties of Human Hair",
            start: "2026-01-08 13:00:00",
            end: "2026-01-08 16:00:00",
            link: "https://konugolu.ap.gov.in/loginform.do"
        }
    ];

    const filteredData = auctionData.filter(item =>
        item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.department.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="min-h-screen flex flex-col bg-slate-50/50">
            <Header />

            <main className="flex-1 container py-10 px-4 max-w-7xl animate-in fade-in duration-500">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-slate-900 mb-2 flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-orange-100 flex items-center justify-center text-orange-600">
                            <Clock className="h-6 w-6" />
                        </div>
                        {t('auctions.title')}
                    </h1>
                    <p className="text-slate-600">{t('auctions.subtitle')}</p>
                </div>

                <Card className="border-0 shadow-2xl shadow-slate-200/50 overflow-hidden rounded-2xl bg-white/80 backdrop-blur-sm">
                    <CardHeader className="border-b border-slate-100 p-6">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="space-y-1">
                                <CardTitle className="text-xl">{t('auctions.schedule')}</CardTitle>
                                <CardDescription>Monitor and participate in live auction events</CardDescription>
                            </div>
                            <div className="relative w-full md:w-96">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                <Input
                                    placeholder={t('auctions.searchPlaceholder')}
                                    className="pl-10 h-11 bg-slate-50 border-slate-200 focus:ring-orange-100 focus:border-orange-400 rounded-xl transition-all"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader className="bg-slate-50/50">
                                    <TableRow className="hover:bg-transparent">
                                        <TableHead className="w-[120px] font-bold py-4 pl-6 text-slate-600">{t('auctions.auctionId')}</TableHead>
                                        <TableHead className="font-bold py-4 text-slate-600">{t('auctions.descDept')}</TableHead>
                                        <TableHead className="font-bold py-4 text-slate-600">{t('auctions.timing')}</TableHead>
                                        <TableHead className="w-[180px] text-right font-bold py-4 pr-6 text-slate-600">{t('auctions.action')}</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredData.length > 0 ? (
                                        filteredData.map((item, index) => (
                                            <TableRow key={index} className="group hover:bg-orange-50/30 transition-all border-b border-slate-50 last:border-0">
                                                <TableCell className="font-bold text-orange-600 pl-6 py-6">
                                                    #{item.id}
                                                    <div className="text-[10px] font-medium text-slate-400 uppercase mt-1">{item.type}</div>
                                                </TableCell>
                                                <TableCell className="py-6">
                                                    <div className="font-semibold text-slate-800 leading-relaxed max-w-lg mb-2">
                                                        {item.description}
                                                    </div>
                                                    <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                                                        <Building2 className="h-3 w-3 text-blue-500" />
                                                        {item.department}
                                                    </div>
                                                </TableCell>
                                                <TableCell className="py-6">
                                                    <div className="space-y-2">
                                                        <div className="flex items-center gap-2 text-xs font-medium bg-green-50 text-green-700 w-fit px-2 py-1 rounded">
                                                            <Calendar className="h-3 w-3" />
                                                            {t('auctions.starts')}: {item.start}
                                                        </div>
                                                        <div className="flex items-center gap-2 text-xs font-medium bg-red-50 text-red-700 w-fit px-2 py-1 rounded">
                                                            <Clock className="h-3 w-3" />
                                                            {t('auctions.ends')}: {item.end}
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-right pr-6 py-6">
                                                    <Button
                                                        size="sm"
                                                        className="bg-slate-900 hover:bg-black text-white rounded-lg px-4 flex items-center gap-2 ml-auto shadow-lg shadow-slate-200 transition-all hover:scale-105 active:scale-95"
                                                        asChild
                                                    >
                                                        <a href={item.link} target="_blank" rel="noopener noreferrer">
                                                            <span>{t('auctions.bidPortal')}</span>
                                                            <ExternalLink className="h-3.5 w-3.5" />
                                                        </a>
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={4} className="h-48 text-center bg-white">
                                                <div className="flex flex-col items-center justify-center space-y-3 opacity-50">
                                                    <Search className="h-10 w-10 text-slate-300" />
                                                    <p className="text-slate-500 font-medium italic">{t('auctions.noAuctions')}</p>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Card>

                <div className="mt-8 flex items-start gap-3 p-4 bg-orange-50 border border-orange-100 rounded-xl text-orange-800">
                    <Info className="h-5 w-5 shrink-0 mt-0.5" />
                    <div className="text-sm">
                        <p className="font-bold mb-1">{t('auctions.notice')}:</p>
                        <ul className="list-disc pl-4 space-y-1 opacity-90">
                            <li>{t('auctions.noticeItems.timings')}</li>
                            <li>{t('auctions.noticeItems.registration')}</li>
                            <li>{t('auctions.noticeItems.rules')}</li>
                        </ul>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default UpcomingAuctions;
