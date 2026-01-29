import React, { useState } from 'react';
import { ReportLayout } from '@/components/reports/ReportLayout';
import { ReportFilter } from '@/components/reports/ReportFilter';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { reportService, ReportFilterRequest } from '@/services/reportService';
import { toast } from 'react-hot-toast';

const AdmissionRegisterReport = () => {
    const [data, setData] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    const fetchReport = async (filters: ReportFilterRequest) => {
        try {
            setLoading(true);
            const result = await reportService.getAdmissionRegister(filters);
            setData(result);
        } catch (error) {
            console.error(error);
            toast.error("Failed to fetch report");
        } finally {
            setLoading(false);
        }
    };

    return (
        <ReportLayout title="Admission Register" onExport={() => console.log('Exporting...')}>
            <ReportFilter onFilter={fetchReport} />

            <div className="border rounded-md mt-4">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Admission No</TableHead>
                            <TableHead>Student Name</TableHead>
                            <TableHead>Class - Section</TableHead>
                            <TableHead>Father Name</TableHead>
                            <TableHead>Gender</TableHead>
                            <TableHead>Mobile</TableHead>
                            <TableHead>Enrollment Date</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={7} className="text-center h-24">Loading...</TableCell>
                            </TableRow>
                        ) : data.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={7} className="text-center h-24 text-muted-foreground">
                                    No records found. Apply filters to view data.
                                </TableCell>
                            </TableRow>
                        ) : (
                            data.map((item, index) => (
                                <TableRow key={index}>
                                    <TableCell className="font-medium">{item.admissionNo}</TableCell>
                                    <TableCell>{item.studentName}</TableCell>
                                    <TableCell>{item.classSection}</TableCell>
                                    <TableCell>{item.fatherName}</TableCell>
                                    <TableCell>{item.gender}</TableCell>
                                    <TableCell>{item.mobile}</TableCell>
                                    <TableCell>{new Date(item.enrollmentDate).toLocaleDateString()}</TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </ReportLayout>
    );
};

export default AdmissionRegisterReport;
