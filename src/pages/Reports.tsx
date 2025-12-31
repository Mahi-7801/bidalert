
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, Download, BarChart, Users } from "lucide-react";
import { toast } from "sonner";

const Reports = () => {
    const reports = [
        {
            title: "Bid Evaluation Report",
            description: "Detailed report of all evaluated bids and their scores.",
            icon: <FileText className="h-8 w-8 text-blue-500" />,
            action: async () => toast.info("Downloading Evaluation Report...")
        },
        {
            title: "Tender Summary",
            description: "Overview of all active and past tenders.",
            icon: <BarChart className="h-8 w-8 text-green-500" />,
            action: async () => toast.info("Downloading Tender Summary...")
        },
        {
            title: "User Activity Log",
            description: "Audit trail of user actions and system events.",
            icon: <Users className="h-8 w-8 text-purple-500" />,
            action: async () => toast.info("Downloading Activity Log...")
        }
    ];

    return (
        <div className="min-h-screen flex flex-col bg-slate-50">
            <Header />
            <div className="container py-8 px-4 flex-1">
                <h1 className="text-3xl font-bold mb-6 text-slate-800">Reports Center</h1>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {reports.map((report, index) => (
                        <Card key={index} className="hover:shadow-lg transition-shadow">
                            <CardHeader>
                                <div className="flex justify-between items-start">
                                    {report.icon}
                                    <Button variant="ghost" size="icon" onClick={report.action}>
                                        <Download className="h-4 w-4" />
                                    </Button>
                                </div>
                                <CardTitle className="mt-4">{report.title}</CardTitle>
                                <CardDescription>{report.description}</CardDescription>
                            </CardHeader>
                            <CardFooter>
                                <Button className="w-full" variant="outline" onClick={report.action}>
                                    Download PDF
                                </Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            </div>
            <Footer />
        </div>
    );
};

export default Reports;
