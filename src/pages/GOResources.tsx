import { useState } from "react";
import { useTranslation } from "react-i18next";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, ExternalLink, FileText, Download } from "lucide-react";
import { Button } from "@/components/ui/button";

const GOResources = () => {
    const { t } = useTranslation();
    const [searchQuery, setSearchQuery] = useState("");

    const goData = [
        {
            title: "Modification to Evaluation Of Bid Capacity - Orders - Issued.",
            link: "https://apeprocurement.gov.in/downloads/GO-MS-NO-4.pdf",
            ref: "GO-MS-NO-4.pdf",
            details: "Dated: 10-02-2025 - Water Resources Department"
        },
        {
            title: "Cancellation of Orders Issued regarding Reverse Tendering And Implementation of Conventional Tender Process",
            link: "https://apeprocurement.gov.in/downloads/GO-MS-NO-40.pdf",
            ref: "GO-MS-NO-40.pdf",
            details: "Dated: 15-09-2024 - WATER RESOURCES (REFORMS) DEPARTMENT"
        },
        {
            title: "Submission of Hard Copies of documents uploaded by bidders - Instructions Issued",
            link: "https://apeprocurement.gov.in/downloads/Memo-27032020.pdf",
            ref: "Memo-27032020.pdf",
            details: "Dated: 27-03-2020 - REFORMS Department"
        },
        {
            title: "Tender procedures & Registration of contractors - Second and subsequent tender calls",
            link: "https://apeprocurement.gov.in/downloads/GO-MS-NO-73.pdf",
            ref: "GO-MS-NO-73.pdf",
            details: "Dated: 27-06-2009 - I & CAD Department"
        },
        {
            title: "Comprehensive Budget Release Order (CBRO) & Budget Distribution - Declaration of Budget Availability",
            link: "https://apeprocurement.gov.in/downloads/GO-MS-NO-127.pdf",
            ref: "GO-MS-NO-127.pdf",
            details: "Dated: 14-12-2023 - Finance Department"
        },
        {
            title: "Comprehensive Budget Release Order (CBRO) & Budget Distribution Orders",
            link: "https://apeprocurement.gov.in/downloads/GO-MS-NO-45.pdf",
            ref: "GO-MS-NO-45.pdf",
            details: "Dated: 11-04-2023 - Finance Department"
        },
        {
            title: "EMD & FSD Relaxation in view of COVID-19 pandemic",
            link: "https://apeprocurement.gov.in/downloads/G.O.Rt.No.117.pdf",
            ref: "G.O.Rt.No.117.pdf",
            details: "Dated: 17-05-2022 - Finance Department"
        },
        {
            title: "Treasury Financial Rules - EMD & FSD Relaxation COVID-19 pandemic - Further Orders",
            link: "https://apeprocurement.gov.in/downloads/G.O.Rt.No.266.pdf",
            ref: "G.O. Rt. No.266",
            details: "Dated: 15-02-2021 - Finance Department"
        },
        {
            title: "Reforms in e-Procurement - Submission of Hard Copies for Tender cum Reverse auctioning",
            link: "https://apeprocurement.gov.in/downloads/2020ICAD_MS50.pdf",
            ref: "GO-MS-NO-50",
            details: "Dated: 15-10-2020 - WATER RESOURCES (REFORMS) DEPARTMENT"
        },
        {
            title: "Mandatory implementation of Reverse Tendering (Rs.1.00 crore and above)",
            link: "https://apeprocurement.gov.in/downloads/GO-MS-NO-79.pdf",
            ref: "GO-MS-NO-79",
            details: "Dated: 25-08-2020 - Finance Department"
        },
        {
            title: "Improvements of eprocurement system - create awareness on changes to stake holders",
            link: "https://apeprocurement.gov.in/downloads/Awarenessholders.pdf",
            ref: "Letter no: 1086808/ITE&C/eProc/2020",
            details: "Dated: 07-03-2020 - ITE & C Department"
        },
        {
            title: "Modalities on Tender-cum-reverse auctioning process for ongoing and fresh works",
            link: "https://apeprocurement.gov.in/downloads/GO-MS-No-67.pdf",
            ref: "GO-MS-No-67",
            details: "Dated: 16-08-2019 - Water Resources Department"
        },
        {
            title: "Implementing 'Konugolu' portal for eAuction services",
            link: "https://apeprocurement.gov.in/downloads/GO-MS-No-16.PDF",
            ref: "GO-MS-No-16",
            details: "Dated: 27-09-2018 - IT,E&C Department"
        },
        {
            title: "Streamlining Powers of Administrative Approval, Technical Sanction and Tenders",
            link: "https://apeprocurement.gov.in/downloads/2018ICAD_MS41.PDF",
            ref: "GO-MS-No-41",
            details: "Dated: 24-05-2018 - Water Resources Department"
        },
        {
            title: "e M-book Implementation as a pilot project in Krishna Delta System",
            link: "https://apeprocurement.gov.in/downloads/2017ICAD_RT645.pdf",
            ref: "GO-MS-No-645",
            details: "Dated: 13-11-2017 - Water Resources Department"
        },
        {
            title: "Modification to the evaluation of Bid Capacity - Contractor Rules",
            link: "https://apeprocurement.gov.in/downloads/GOMSNo13-2017.PDF",
            ref: "GO-MS-No-13",
            details: "Dated: 10-02-2017 - Water Resources (Reforms) Department"
        },
        {
            title: "Remittance of successful bidder/supplier EMD to User Departments",
            link: "https://apeprocurement.gov.in/downloads/ITEC-Department-APProcurementPolicy.pdf",
            ref: "GO-Ms-No-12",
            details: "Dated: 01-06-2016 - ITE & C Department"
        }
    ];

    const filteredData = goData.filter(item =>
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.ref.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.details.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="min-h-screen flex flex-col bg-slate-50/50">
            <Header />

            <main className="flex-1 container py-10 px-4 max-w-7xl">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-slate-900 mb-2 flex items-center gap-2">
                        <FileText className="h-8 w-8 text-blue-600" />
                        {t('gos.title')}
                    </h1>
                    <p className="text-slate-600">{t('gos.subtitle')}</p>
                </div>

                <Card className="border-0 shadow-xl shadow-slate-200/50 overflow-hidden rounded-2xl">
                    <CardHeader className="bg-white border-b border-slate-100 p-6">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="space-y-1">
                                <CardTitle>{t('gos.repository')}</CardTitle>
                                <CardDescription>Search and download official GO documents</CardDescription>
                            </div>
                            <div className="relative w-full md:w-96">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                <Input
                                    placeholder={t('gos.searchPlaceholder')}
                                    className="pl-10 h-11 bg-slate-50 border-slate-200 focus:ring-blue-100 rounded-xl"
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
                                        <TableHead className="w-[100px] font-bold py-4">{t('gos.reference')}</TableHead>
                                        <TableHead className="font-bold py-4">{t('gos.subject')}</TableHead>
                                        <TableHead className="font-bold py-4">{t('gos.deptDate')}</TableHead>
                                        <TableHead className="w-[150px] text-right font-bold py-4">{t('common.action')}</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredData.length > 0 ? (
                                        filteredData.map((item, index) => (
                                            <TableRow key={index} className="group hover:bg-blue-50/30 transition-colors">
                                                <TableCell className="font-semibold text-blue-700 whitespace-nowrap">
                                                    {item.ref}
                                                </TableCell>
                                                <TableCell className="font-medium text-slate-800 leading-relaxed max-w-md">
                                                    {item.title}
                                                </TableCell>
                                                <TableCell className="text-slate-500 text-sm italic">
                                                    {item.details}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex justify-end gap-2">
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            className="h-9 w-9 p-0 rounded-full text-blue-600 hover:bg-blue-100 transition-all opacity-0 group-hover:opacity-100"
                                                            asChild
                                                        >
                                                            <a href={item.link} target="_blank" rel="noopener noreferrer">
                                                                <ExternalLink className="h-4 w-4" />
                                                            </a>
                                                        </Button>
                                                        <Button
                                                            size="sm"
                                                            className="bg-blue-600 hover:bg-blue-700 rounded-lg flex items-center gap-2"
                                                            asChild
                                                        >
                                                            <a href={item.link} target="_blank" rel="noopener noreferrer">
                                                                <Download className="h-4 w-4" />
                                                                <span>{t('common.pdf')}</span>
                                                            </a>
                                                        </Button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={4} className="h-32 text-center text-slate-500 italic">
                                                {t('gos.noResults')}
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Card>
            </main>

            <Footer />
        </div>
    );
};

export default GOResources;
