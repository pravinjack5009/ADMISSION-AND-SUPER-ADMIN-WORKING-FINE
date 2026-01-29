import React, { useState, useEffect } from 'react';
import { ReportLayout } from '@/components/reports/ReportLayout';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { reportService } from '@/services/reportService';
import { toast } from 'react-hot-toast';
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

const ClassTeacherReport = () => {
    const [data, setData] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [academicYearId, setAcademicYearId] = useState<string>("1"); // Default ID, replace with logic

    // Fetch on load or change
    useEffect(() => {
        if (academicYearId) fetchReport();
    }, [academicYearId]);

    const fetchReport = async () => {
        try {
            setLoading(true);
            const result = await reportService.getClassTeacherReport(Number(academicYearId));
            setData(result);
        } catch (error) {
            console.error(error);
            toast.error("Failed to fetch class teacher report");
        } finally {
            setLoading(false);
        }
    };

    return (
        <ReportLayout title="Class Teacher Report" onExport={() => console.log('Exporting...')}>

            <Card className="mb-6 no-print">
                <CardContent className="pt-6">
                    <div className="w-full md:w-1/3 space-y-2">
                        <Label>Select Academic Year</Label>
                        <Select value={academicYearId} onValueChange={setAcademicYearId}>
                            <SelectTrigger>
                                <SelectValue placeholder="Year" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="1">2025-2026</SelectItem>
                                {/* Populate dynamically */}
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            <div className="border rounded-md mt-4">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Class</TableHead>
                            <TableHead>Section</TableHead>
                            <TableHead className="w-[300px]">Class Teacher Name</TableHead>
                            <TableHead className="text-right">Total Students</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={4} className="text-center h-24">Loading...</TableCell>
                            </TableRow>
                        ) : data.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={4} className="text-center h-24 text-muted-foreground">
                                    No class teachers assigned for this year.
                                </TableCell>
                            </TableRow>
                        ) : (
                            data.map((item, index) => (
                                <TableRow key={index}>
                                    <TableCell className="font-medium">{item.className}</TableCell>
                                    <TableCell>{item.sectionName}</TableCell>
                                    <TableCell>{item.teacherName}</TableCell>
                                    <TableCell className="text-right">{item.studentCount}</TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </ReportLayout>
    );
};

export default ClassTeacherReport;
