import React, { useState } from 'react';
import { ReportLayout } from '@/components/reports/ReportLayout';
import { ReportFilter } from '@/components/reports/ReportFilter';
import { reportService } from '@/services/reportService';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";

const TCReport = () => {
    const [data, setData] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    const fetchData = async (filters: any) => {
        setLoading(true);
        try {
            const result = await reportService.getTCIssuedReport(filters);
            setData(result);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <ReportLayout title="TC Issued Report" onPrint={() => window.print()}>
            <div className="no-print mb-6">
                <ReportFilter onFilter={fetchData} showDateRange={true} title="Filter by Issue Date" />
            </div>

            <Card>
                <CardContent className="p-0">
                    <div className="rounded-md border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>TC No</TableHead>
                                    <TableHead>Student Name</TableHead>
                                    <TableHead>Adm No</TableHead>
                                    <TableHead>Class</TableHead>
                                    <TableHead>Issue Date</TableHead>
                                    <TableHead>Reason</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {loading ? (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-center py-8">Loading...</TableCell>
                                    </TableRow>
                                ) : data.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No TCs found for the selected criteria.</TableCell>
                                    </TableRow>
                                ) : (
                                    data.map((item, index) => (
                                        <TableRow key={index}>
                                            <TableCell className="font-medium">{item.tcNumber}</TableCell>
                                            <TableCell>{item.studentName}</TableCell>
                                            <TableCell>{item.admissionNo}</TableCell>
                                            <TableCell>{item.className} - {item.sectionName}</TableCell>
                                            <TableCell>{new Date(item.issueDate).toLocaleDateString()}</TableCell>
                                            <TableCell>{item.reasonForLeaving}</TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>
        </ReportLayout>
    );
};

export default TCReport;
