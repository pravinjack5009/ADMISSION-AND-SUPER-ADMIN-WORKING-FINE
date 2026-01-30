import React, { useState } from 'react';
import { ReportLayout } from '@/components/reports/ReportLayout';
import { ReportFilter } from '@/components/reports/ReportFilter';
import { reportService } from '@/services/reportService';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";


const StudentStrengthReport = () => {
    const [data, setData] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchData = async (filters: any) => {
        setLoading(true);
        setError(null);
        try {
            console.log("Fetching student strength with filters:", filters);
            const result = await reportService.getStudentStrength(filters);
            console.log("Received result:", result);
            setData(result);
        } catch (error: any) {
            console.error("Error fetching report:", error);
            setError(error.message || "Failed to fetch report data. Please check server logs.");
        } finally {
            setLoading(false);
        }
    };

    const totalStudents = data.reduce((sum, item) => sum + item.totalStudents, 0);
    const totalBoys = data.reduce((sum, item) => sum + item.boysCount, 0);
    const totalGirls = data.reduce((sum, item) => sum + item.girlsCount, 0);

    return (
        <ReportLayout title="Student Strength Report" onPrint={() => window.print()}>
            <div className="no-print mb-6">
                <ReportFilter onFilter={fetchData} />
            </div>

            <Card>
                <CardContent className="p-6">
                    <div className="mb-4 flex justify-between items-center bg-muted/50 p-4 rounded-lg">
                        <div className="text-sm font-medium">Total Strength: <span className="text-xl font-bold ml-2">{totalStudents}</span></div>
                        <div className="text-sm font-medium">Boys: <span className="text-xl font-bold ml-2 text-blue-600">{totalBoys}</span></div>
                        <div className="text-sm font-medium">Girls: <span className="text-xl font-bold ml-2 text-pink-600">{totalGirls}</span></div>
                    </div>

                    {error && (
                        <div className="bg-destructive/10 text-destructive p-4 rounded-md mb-4">
                            {error}
                        </div>
                    )}

                    <div className="rounded-md border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Academic Year</TableHead>
                                    <TableHead>Class</TableHead>
                                    <TableHead>Section</TableHead>
                                    <TableHead className="text-right">Boys</TableHead>
                                    <TableHead className="text-right">Girls</TableHead>
                                    <TableHead className="text-right">Total</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {loading ? (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-center py-8">Loading...</TableCell>
                                    </TableRow>
                                ) : data.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No data found. Apply filters to view report.</TableCell>
                                    </TableRow>
                                ) : (
                                    data.map((item, index) => (
                                        <TableRow key={index}>
                                            <TableCell>{item.academicYear}</TableCell>
                                            <TableCell>{item.className}</TableCell>
                                            <TableCell>{item.sectionName}</TableCell>
                                            <TableCell className="text-right font-mono">{item.boysCount}</TableCell>
                                            <TableCell className="text-right font-mono">{item.girlsCount}</TableCell>
                                            <TableCell className="text-right font-bold font-mono">{item.totalStudents}</TableCell>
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

export default StudentStrengthReport;
