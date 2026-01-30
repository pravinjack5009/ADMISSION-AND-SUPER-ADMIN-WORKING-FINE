import React, { useState } from 'react';
import { ReportLayout } from '@/components/reports/ReportLayout';
import { ReportFilter } from '@/components/reports/ReportFilter';
import { reportService } from '@/services/reportService';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
// import { Badge } from "@/components/ui/badge";
// import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const StudentDetailedReport = () => {
    const [data, setData] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchData = async (filters: any) => {
        setLoading(true);
        setError(null);
        try {
            console.log("Fetching detailed report with filters:", filters);
            const result = await reportService.getStudentDetailed(filters);
            console.log("Received result:", result);
            setData(result);
        } catch (error: any) {
            console.error("Error fetching report:", error);
            setError(error.message || "Failed to fetch report data.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <ReportLayout title="Student Detailed Report" onPrint={() => window.print()}>
            <div className="no-print mb-6">
                <ReportFilter onFilter={fetchData} showStudentSearch={true} />
            </div>

            <Card>
                <CardContent className="p-0">
                    {error && (
                        <div className="bg-destructive/10 text-destructive p-4 m-4 rounded-md">
                            {error}
                        </div>
                    )}
                    <div className="rounded-md border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Adm No</TableHead>
                                    <TableHead>Student Name</TableHead>
                                    <TableHead>Class</TableHead>
                                    <TableHead>Gender</TableHead>
                                    <TableHead>Parent Info</TableHead>
                                    <TableHead>DOB</TableHead>
                                    <TableHead>Status</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {loading ? (
                                    <TableRow>
                                        <TableCell colSpan={7} className="text-center py-8">Loading...</TableCell>
                                    </TableRow>
                                ) : data.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No data found.</TableCell>
                                    </TableRow>
                                ) : (
                                    data.map((student) => (
                                        <TableRow key={student.studentId}>
                                            <TableCell className="font-medium">{student.admissionNo}</TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                                                        {student.studentName.charAt(0)}
                                                    </div>
                                                    <div className="flex flex-col">
                                                        <span>{student.studentName}</span>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell>{student.className} - {student.sectionName}</TableCell>
                                            <TableCell>{student.gender}</TableCell>
                                            <TableCell>
                                                <div className="flex flex-col text-sm">
                                                    <span>{student.parentName}</span>
                                                    <span className="text-xs text-muted-foreground">{student.mobile}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell>{new Date(student.dob).toLocaleDateString()}</TableCell>
                                            <TableCell>
                                                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${student.admissionStatus === 'Active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                                                    {student.admissionStatus}
                                                </span>
                                            </TableCell>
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

export default StudentDetailedReport;
