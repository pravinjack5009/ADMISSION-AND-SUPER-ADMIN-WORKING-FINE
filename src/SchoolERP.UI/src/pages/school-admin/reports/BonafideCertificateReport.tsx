import React, { useState } from 'react';
import { ReportLayout } from '@/components/reports/ReportLayout';
import { ReportFilter } from '@/components/reports/ReportFilter';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { reportService } from '@/services/reportService';
import { toast } from 'react-hot-toast';

const BonafideCertificateReport = () => {
    const [certificateData, setCertificateData] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    // This report is usually for a Single Student, so we need a search or ID input
    // The filter component handles "Student Search", which passes studentId
    const fetchCertificate = async (filters: any) => {
        if (!filters.studentId) {
            toast.error("Please select a student first.");
            return;
        }

        try {
            setLoading(true);
            // Assuming the filter returns a studentId (could be GUID or Int depending on implementation)
            const result = await reportService.getCertificateData(filters.studentId);
            setCertificateData(result);
        } catch (error) {
            console.error(error);
            toast.error("Failed to fetch certificate data");
        } finally {
            setLoading(false);
        }
    };

    return (
        <ReportLayout title="Bonafide Certificate" onPrint={() => window.print()}>
            <div className="no-print">
                <ReportFilter onFilter={fetchCertificate} showStudentSearch={true} title="Search Student" />
            </div>

            {loading ? (
                <div className="text-center py-10">Loading Certificate Data...</div>
            ) : certificateData ? (
                <Card className="max-w-3xl mx-auto mt-8 border-2 border-primary/20 shadow-lg print:border-none print:shadow-none">
                    <CardContent className="p-12 space-y-8 text-center" id="certificate-print-area">

                        {/* Header */}
                        <div className="space-y-2">
                            <h1 className="text-4xl font-serif font-bold text-primary">SCHOOL NAME HERE</h1>
                            <p className="text-muted-foreground">Address Line 1, City, State, Pin Code</p>
                            <div className="border-b-2 border-primary w-24 mx-auto pt-4"></div>
                        </div>

                        {/* Title */}
                        <div className="pt-8 pb-4">
                            <h2 className="text-3xl font-serif font-bold uppercase tracking-widest decoration-double underline decoration-primary">Bonafide Certificate</h2>
                        </div>

                        {/* Body */}
                        <div className="text-left space-y-6 text-lg leading-relaxed font-serif px-8">
                            <p>
                                This is to certify that <strong>{certificateData.studentName}</strong>
                                (Admission No: <strong>{certificateData.admissionNo}</strong>),
                                Son/Daughter of <strong>Mr. {certificateData.fatherName}</strong> and
                                <strong>Mrs. {certificateData.motherName}</strong>, is a bonafide student of this institution.
                            </p>
                            <p>
                                He/She is studying in Class <strong>{certificateData.className} - {certificateData.sectionName}</strong>
                                during the academic year <strong>{certificateData.academicYear}</strong>.
                            </p>
                            <p>
                                His/Her Date of Birth as per our records is <strong>{new Date(certificateData.dob).toLocaleDateString()}</strong>.
                            </p>
                            <p>
                                He/She bears a good moral character.
                            </p>
                        </div>

                        {/* Footer */}
                        <div className="flex justify-between items-end pt-24 px-8">
                            <div className="text-center">
                                <p>Date: {new Date().toLocaleDateString()}</p>
                                <p className="font-bold mt-8">Place</p>
                            </div>
                            <div className="text-center">
                                <div className="h-16"></div> {/* Seal space */}
                                <p className="font-bold border-t border-black px-8 pt-2">Principal Signature</p>
                            </div>
                        </div>

                    </CardContent>
                </Card>
            ) : (
                <div className="text-center py-10 text-muted-foreground no-print">
                    Search for a student to generate their Bonafide Certificate.
                </div>
            )}
        </ReportLayout>
    );
};

export default BonafideCertificateReport;
