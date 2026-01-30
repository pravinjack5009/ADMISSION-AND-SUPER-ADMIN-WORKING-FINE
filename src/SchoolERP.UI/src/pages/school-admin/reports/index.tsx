import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, Award, Calendar, Users, BarChart } from "lucide-react";
import { useRouter } from 'next/router';

const ReportCategory = ({ title, icon: Icon, reports }: any) => {
    const router = useRouter();
    return (
        <Card>
            <CardHeader className="flex flex-row items-center gap-4 space-y-0 pb-2">
                <Icon className="h-6 w-6 text-primary" />
                <CardTitle className="text-xl font-bold">{title}</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-1 gap-2">
                    {reports.map((report: any) => (
                        <Button
                            key={report.path}
                            variant="ghost"
                            className="justify-start h-auto py-2 px-4"
                            onClick={() => router.push(report.path)}
                        >
                            <div className="flex flex-col items-start text-left">
                                <span className="font-medium">{report.name}</span>
                                <span className="text-xs text-muted-foreground">{report.desc}</span>
                            </div>
                        </Button>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
};

const ReportsDashboard = () => {
    const admissionReports = [
        { name: "Admission Register", desc: "List of all admitted students", path: "/school-admin/reports/AdmissionRegisterReport" },
        { name: "Student Strength", desc: "Total strength (Boys/Girls/Total)", path: "/school-admin/reports/student-strength" },
        { name: "Student Detailed", desc: "Detailed student list with filters", path: "/school-admin/reports/student-detailed" },
        { name: "Admission Cancel Report", desc: "List of cancelled/rejected applications", path: "/school-admin/reports/admission-cancelled" },
        { name: "Student Birthday", desc: "Upcoming birthdays", path: "/school-admin/reports/student-birthdays" },
    ];

    const certificateReports = [
        { name: "Bonafide Certificate", desc: "Generate Bonafide for student", path: "/school-admin/reports/BonafideCertificateReport" },
        { name: "Bonafide Issued", desc: "List of issued Bonafide certificates", path: "/school-admin/reports/bonafide-issued" },
        { name: "Conduct Issued", desc: "List of issued Conduct certificates", path: "/school-admin/reports/conduct-issued" },
        { name: "TC Report", desc: "List of Issued Transfer Certificates", path: "/school-admin/reports/tc-report" },
        { name: "Student Data Certificate", desc: "Student profile summary", path: "/school-admin/reports/student-data-certificate" },
        { name: "Study Certificate", desc: "Proof of study", path: "/school-admin/reports/study-certificate" },
    ];

    const attendanceReports = [
        { name: "Daily Attendance", desc: "Daily class-wise attendance status", path: "/school-admin/reports/DailyAttendanceReport" },
        { name: "Student Attendance", desc: "Individual student attendance log", path: "/school-admin/reports/student-attendance" },
        { name: "100% Attendance", desc: "Students with perfect attendance", path: "/school-admin/reports/100-percent-attendance" },
        { name: "Yearly Attendance", desc: "Yearly summary per class", path: "/school-admin/reports/yearly-attendance" },
    ];

    const staffReports = [
        { name: "Class Teacher Report", desc: "List of class teachers", path: "/school-admin/reports/ClassTeacherReport" },
        { name: "Month End Report", desc: "Summary of month's activities", path: "/school-admin/reports/month-end-report" },
    ];

    return (
        <div className="p-6 space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Reports Dashboard</h1>
                <p className="text-muted-foreground">Select a report to view, filter, and export.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
                <ReportCategory title="Admission Reports" icon={Users} reports={admissionReports} />
                <ReportCategory title="Certificates" icon={Award} reports={certificateReports} />
                <ReportCategory title="Attendance Reports" icon={Calendar} reports={attendanceReports} />
                <ReportCategory title="Administrative Reports" icon={BarChart} reports={staffReports} />
            </div>
        </div>
    );
};

export default ReportsDashboard;
