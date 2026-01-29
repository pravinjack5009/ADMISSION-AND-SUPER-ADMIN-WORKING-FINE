import React, { useState } from 'react';
import { ReportLayout } from '@/components/reports/ReportLayout';
import { ReportFilter } from '@/components/reports/ReportFilter';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { reportService } from '@/services/reportService';
import { toast } from 'react-hot-toast';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const DailyAttendanceReport = () => {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    const fetchReport = async (filters: any) => {
        if (!filters.classId || !filters.sectionId || !filters.fromDate) {
            toast.error("Please select Class, Section and Date");
            return;
        }

        try {
            setLoading(true);
            const result = await reportService.getDailyAttendance(filters);
            setData(result);
        } catch (error) {
            console.error(error);
            toast.error("Failed to fetch attendance data");
        } finally {
            setLoading(false);
        }
    };

    return (
        <ReportLayout title="Daily Attendance Report" onPrint={() => window.print()}>
            <div className="no-print">
                <ReportFilter onFilter={fetchReport} showDateRange={true} title="Filter Attendance" />
            </div>

            {loading ? (
                <div className="text-center py-10">Loading Attendance...</div>
            ) : data ? (
                <div className="space-y-6">
                    {/* Summary Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <Card>
                            <CardHeader className="pb-2"><CardTitle className="text-sm">Total Students</CardTitle></CardHeader>
                            <CardContent className="text-2xl font-bold">{data.totalStudents}</CardContent>
                        </Card>
                        <Card className="bg-green-50 border-green-200">
                            <CardHeader className="pb-2"><CardTitle className="text-sm text-green-700">Present</CardTitle></CardHeader>
                            <CardContent className="text-2xl font-bold text-green-700">{data.presentCount}</CardContent>
                        </Card>
                        <Card className="bg-red-50 border-red-200">
                            <CardHeader className="pb-2"><CardTitle className="text-sm text-red-700">Absent</CardTitle></CardHeader>
                            <CardContent className="text-2xl font-bold text-red-700">{data.absentCount}</CardContent>
                        </Card>
                    </div>

                    {/* Report Header */}
                    <div className="border p-4 rounded-md">
                        <h3 className="font-bold text-lg text-center underline">Attendance Sheet</h3>
                        <div className="flex justify-between mt-2 text-sm">
                            <span><strong>Class:</strong> {data.className} - {data.sectionName}</span>
                            <span><strong>Date:</strong> {new Date(data.date).toLocaleDateString()}</span>
                        </div>
                    </div>

                    {/* Absentees List */}
                    {data.absentees && data.absentees.length > 0 ? (
                        <div className="border rounded-md">
                            <div className="bg-muted p-2 font-semibold">Absentees List</div>
                            <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                                {data.absentees.map((name: string, i: number) => (
                                    <div key={i} className="flex items-center gap-2">
                                        <span className="w-6 h-6 rounded-full bg-red-100 text-red-600 flex items-center justify-center text-xs font-bold">{i + 1}</span>
                                        <span>{name}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (data.presentCount === 0 && data.absentCount === 0 && data.totalStudents > 0) ? (
                        <div className="text-center p-8 bg-gray-50 text-gray-500 rounded-md border border-dashed">
                             ⚠️ No attendance records found for this date.
                        </div>
                    ) : (
                        <div className="text-center p-8 bg-green-50 text-green-700 rounded-md">
                            🎉 100% Attendance today! No absentees.
                        </div>
                    )}
                </div>
            ) : (
                <div className="text-center py-10 text-muted-foreground">
                    Select filters to view daily attendance.
                </div>
            )}
        </ReportLayout>
    );
};

export default DailyAttendanceReport;
