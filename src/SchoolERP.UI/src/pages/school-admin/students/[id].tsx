import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '@/components/layout/Layout';
import ModuleGuard from '@/components/auth/ModuleGuard';
import api from '@/lib/axios';
import { ChevronLeft, User, Phone, Mail, MapPin, School, Calendar, BookOpen } from 'lucide-react';

export default function StudentDetails() {
    const router = useRouter();
    const { id } = router.query;
    const [student, setStudent] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [view, setView] = useState('info');

    useEffect(() => {
        if (router.isReady && router.query.view) {
            setView(router.query.view as string);
        }
    }, [router.isReady, router.query]);

    useEffect(() => {
        if (id) fetchStudent();
    }, [id]);

    const fetchStudent = async () => {
        try {
            const res = await api.get(`/Student/${id}`);
            setStudent(res.data);
        } catch (error) {
            console.error("Failed to fetch student", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return (
        <ModuleGuard moduleName="Student Information,Admissions"><Layout><div className="p-8 text-center">Loading...</div></Layout></ModuleGuard>
    );

    if (!student) return (
        <ModuleGuard moduleName="Student Information,Admissions"><Layout><div className="p-8 text-center">Student not found</div></Layout></ModuleGuard>
    );

    return (
        <ModuleGuard moduleName="Student Information,Admissions">
            <Layout>
                <div className="max-w-5xl mx-auto space-y-6 pb-12">
                    {/* Header */}
                    <div className="flex items-center gap-4">
                        <button onClick={() => router.back()} className="p-2 hover:bg-muted rounded-full transition-colors">
                            <ChevronLeft size={24} className="text-muted-foreground" />
                        </button>
                        <div>
                            <h1 className="text-2xl font-bold text-foreground">Student Profile</h1>
                            <p className="text-muted-foreground text-sm">View student details</p>
                        </div>
                    </div>

                    {/* Tabs */}
                    <div className="flex items-center gap-6 border-b border-border mb-6">
                        <button
                            onClick={() => setView('info')}
                            className={`pb-3 px-1 text-sm font-medium transition-colors border-b-2 relative ${view === 'info' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
                        >
                            Student Info
                        </button>
                        <button
                            onClick={() => setView('certificates')}
                            className={`pb-3 px-1 text-sm font-medium transition-colors border-b-2 relative ${view === 'certificates' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
                        >
                            Certificates & Documents
                        </button>
                    </div>

                    {view === 'info' ? (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            {/* Left Column: ID Card Style Profile */}
                            <div className="lg:col-span-1 space-y-6">
                                <div className="bg-card border border-border rounded-2xl p-6 text-center shadow-lg relative overflow-hidden">
                                    <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-r from-blue-600 to-indigo-600 opacity-90"></div>
                                    <div className="relative z-10">
                                        <div className="w-32 h-32 mx-auto bg-card rounded-full p-1 mb-4 shadow-xl">
                                            <div className="w-full h-full rounded-full overflow-hidden bg-muted flex items-center justify-center">
                                                {student.studentPhotoUrl ? (
                                                    <img src={student.studentPhotoUrl} alt="Student" className="w-full h-full object-cover" />
                                                ) : (
                                                    <User className="w-16 h-16 text-muted-foreground" />
                                                )}
                                            </div>
                                        </div>
                                        <h3 className="font-bold text-xl text-foreground">{student.firstName} {student.lastName}</h3>
                                        <p className="text-muted-foreground text-sm mb-4">Class {student.className} - {student.sectionName}</p>

                                        <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium text-foreground ${student.isActive ? 'bg-green-500/10 text-green-600' : 'bg-red-500/10 text-red-600'}`}>
                                            <span className={`w-2 h-2 rounded-full ${student.isActive ? 'bg-green-500' : 'bg-red-500'}`}></span> {student.isActive ? 'Active' : 'Inactive'}
                                        </div>

                                        <button
                                            onClick={async () => {
                                                try {
                                                    await api.patch(`/Student/${id}/status`);
                                                    fetchStudent(); // Reload
                                                } catch (e) { console.error(e); }
                                            }}
                                            className="mt-4 w-full py-2 text-sm font-medium border border-border rounded-lg hover:bg-muted transition-colors"
                                        >
                                            {student.isActive ? 'Deactivate Student' : 'Activate Student'}
                                        </button>

                                        <div className="mt-6 pt-6 border-t border-border grid grid-cols-2 gap-4 text-xs text-left">
                                            <div>
                                                <p className="text-muted-foreground mb-1">Admission No</p>
                                                <p className="font-mono font-medium">{student.admissionNo}</p>
                                            </div>
                                            <div>
                                                <p className="text-muted-foreground mb-1">Roll No</p>
                                                <p className="font-mono font-medium">{student.rollNo || '-'}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-card border border-border rounded-xl p-4 space-y-3">
                                    <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">Quick Contact</h4>
                                    {student.mobile && (
                                        <a href={`tel:${student.mobile}`} className="flex items-center gap-3 p-2 hover:bg-muted rounded-lg transition-colors text-sm">
                                            <Phone size={16} className="text-blue-500" />
                                            <span className="text-foreground">{student.mobile}</span>
                                        </a>
                                    )}
                                    {student.email && (
                                        <a href={`mailto:${student.email}`} className="flex items-center gap-3 p-2 hover:bg-muted rounded-lg transition-colors text-sm">
                                            <Mail size={16} className="text-purple-500" />
                                            <span className="text-foreground truncate">{student.email}</span>
                                        </a>
                                    )}
                                </div>
                            </div>

                            {/* Right Column: Detailed Info */}
                            <div className="lg:col-span-2 space-y-6">
                                {/* Academic Details */}
                                <div className="bg-card border border-border rounded-2xl p-6">
                                    <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                                        <BookOpen size={20} className="text-primary" /> Academic Information
                                    </h3>
                                    <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
                                        <div>
                                            <p className="text-xs text-muted-foreground mb-1">Academic Year</p>
                                            <p className="font-medium text-foreground">{student.academicYear}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-muted-foreground mb-1">Class & Section</p>
                                            <p className="font-medium text-foreground">{student.className} - {student.sectionName}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-muted-foreground mb-1">Date of Admission</p>
                                            <p className="font-medium text-foreground">{new Date(student.enrollmentDate).toLocaleDateString()}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Personal Details */}
                                <div className="bg-card border border-border rounded-2xl p-6">
                                    <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                                        <User size={20} className="text-primary" /> Personal Details
                                    </h3>
                                    <div className="grid grid-cols-2 lg:grid-cols-3 gap-6 text-sm">
                                        <div>
                                            <p className="text-xs text-muted-foreground mb-1">Date of Birth</p>
                                            <p className="font-medium text-foreground">{new Date(student.dateOfBirth).toLocaleDateString()}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-muted-foreground mb-1">Gender</p>
                                            <p className="font-medium text-foreground">{student.gender}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-muted-foreground mb-1">Blood Group</p>
                                            <p className="font-medium text-foreground">-</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Parent Details */}
                                <div className="bg-card border border-border rounded-2xl p-6">
                                    <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                                        <User size={20} className="text-primary" /> Parent Information
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Father</h4>
                                            <p className="text-foreground font-medium">{student.fatherName}</p>
                                        </div>
                                        <div className="space-y-2">
                                            <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Mother</h4>
                                            <p className="text-foreground font-medium">{student.motherName}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <CertificateGenerator studentId={id as string} />
                        </div>
                    )}
                </div>
            </Layout>
        </ModuleGuard>
    );
}

function CertificateGenerator({ studentId }: { studentId: string }) {
    const router = useRouter(); // Import useRouter at top if not available in sub-component, pass as prop or hook
    const [type, setType] = useState('Bonafide');
    const [reason, setReason] = useState('');
    const [previewData, setPreviewData] = useState<any>(null);

    useEffect(() => {
        if (router.query.type) {
            setType(router.query.type as string);
            // Auto-generate preview after a short delay to ensure state update or call directly with new type
            generateWithParams(router.query.type as string);
        }
    }, [router.query.type]);

    // Auto-print effect
    useEffect(() => {
        if (previewData && router.query.autoprint === 'true') {
            // Remove autoprint param to prevent loop/re-trigger on refresh if possible, or just print
            // We'll use a specific customized handlePrint that takes data directly to avoid closure staleness if needed, 
            // but handlePrint uses state 'previewData' which fails in this effect due to closure? 
            // Actually handlePrint uses 'previewData' from scope, so it should be fine if called here.

            // Small delay to ensure render
            const timer = setTimeout(() => {
                handlePrint();
                // Optional: Cleanup URL to stop re-print on reload? 
                // router.replace(...) might cause re-render. Let's keep it simple for now.
            }, 1000);
            return () => clearTimeout(timer);
        }
    }, [previewData, router.query.autoprint]);

    const generateWithParams = async (selectedType: string) => {
        try {
            const res = await api.post('/Certificate/generate', { studentId, type: selectedType, remarks: reason });
            setPreviewData(res.data);
        } catch (e) { console.error(e); }
    };

    const generate = async () => {
        try {
            const res = await api.post('/Certificate/generate', { studentId, type, remarks: reason });
            setPreviewData(res.data);
        } catch (e) { console.error(e); }
    };

    const handlePrint = () => {
        const printWindow = window.open('', '', 'width=800,height=1000');
        if (printWindow) {
            printWindow.document.write(`
                <html>
                <head>
                    <title>${type} Certificate</title>
                    <style>
                        body { font-family: 'Times New Roman', serif; padding: 40px; }
                        .header { text-align: center; margin-bottom: 50px; }
                        .school-name { font-size: 24px; font-weight: bold; text-transform: uppercase; }
                        .address { font-size: 14px; margin-top: 5px; }
                        .title { font-size: 20px; font-weight: bold; text-decoration: underline; margin-top: 30px; }
                        .content { line-height: 2; font-size: 16px; margin: 40px 0; text-align: justify; }
                        .footer { margin-top: 100px; display: flex; justify-content: space-between; font-weight: bold; }
                        .bold { font-weight: bold; }
                        @media print { button { display: none; } }
                    </style>
                </head>
                <body>
                    <div class="header">
                        <div class="school-name">${previewData.schoolName}</div>
                        <div class="address">${previewData.schoolAddress}</div>
                        <div class="title">${type.toUpperCase()} CERTIFICATE</div>
                    </div>
                    
                    <div class="content">
                        ${getCertificateBody(type, previewData)}
                    </div>

                    <div class="footer">
                        <div>Date: ${previewData.date}</div>
                        <div>Principal Signature</div>
                    </div>
                </body>
                </html>
            `);
            printWindow.document.close();
            printWindow.focus();
            printWindow.print();
            printWindow.close();
        }
    };

    const getCertificateBody = (type: string, data: any) => {
        const commonStyles = "font-family: 'Times New Roman', serif; line-height: 1.8; font-size: 16px;";

        switch (type) {
            case 'Bonafide':
                return `
                    <div style="${commonStyles}">
                        <p style="text-align: justify;">
                            This is to certify that <span class="bold" style="text-transform: uppercase;">${data.studentName}</span>, 
                            Admission No. <span class="bold">${data.admissionNo}</span>, 
                            Son/Daughter of Mr. <span class="bold" style="text-transform: uppercase;">${data.fatherName}</span>, 
                            is a bona fide student of this school studying in Class <span class="bold">${data.class}</span> 
                            during the academic year <span class="bold">${data.academicYear}</span>.
                        </p>
                        <p style="text-align: justify; margin-top: 20px;">
                            His/Her date of birth as per our school records is <span class="bold">${data.dob}</span>.
                        </p>
                        <p style="text-align: justify; margin-top: 20px;">
                            He/She bears a good moral character.
                        </p>
                    </div>
                `;
            case 'Study':
                return `
                     <div style="${commonStyles}">
                        <p style="text-align: justify;">
                            This is to certify that <span class="bold" style="text-transform: uppercase;">${data.studentName}</span>,
                            bearing Admission No. <span class="bold">${data.admissionNo}</span>,
                            is a student of <span class="bold">${data.schoolName}</span>.
                        </p>
                        <p style="text-align: justify; margin-top: 20px;">
                            He/She is currently studying in Class <span class="bold">${data.class}</span> for the academic year <span class="bold">${data.academicYear}</span>.
                        </p>
                        <p style="text-align: justify; margin-top: 20px;">
                            This certificate is issued upon the request of the parent for the purpose of 
                            <span class="bold" style="text-decoration: underline;">${data.reasonForLeaving || 'Record Purposes'}</span>.
                        </p>
                    </div>
                `;
            case 'Conduct':
                return `
                    <div style="${commonStyles}">
                        <p style="text-align: justify;">
                             This is to certify that <span class="bold" style="text-transform: uppercase;">${data.studentName}</span> 
                             was a student of this institution studying in Class <span class="bold">${data.class}</span> 
                             during the academic year <span class="bold">${data.academicYear}</span>.
                        </p>
                        <p style="text-align: justify; margin-top: 20px;">
                            During his/her period of study in this school, his/her conduct and character have been found to be <span class="bold">GOOD</span>.
                        </p>
                    </div>
                `;
            case 'TC':
                return `
                    <div style="${commonStyles}">
                        <table style="width:100%; border-collapse: collapse; margin-top: 20px;">
                            <tr style="border-bottom: 1px solid #eee;"><td style="padding: 12px; font-weight: bold; width: 50%;">1. Name of the Student</td><td style="padding: 12px;">${data.studentName}</td></tr>
                            <tr style="border-bottom: 1px solid #eee;"><td style="padding: 12px; font-weight: bold;">2. Father's / Guardian's Name</td><td style="padding: 12px;">${data.fatherName}</td></tr>
                            <tr style="border-bottom: 1px solid #eee;"><td style="padding: 12px; font-weight: bold;">3. Admission Number</td><td style="padding: 12px;">${data.admissionNo}</td></tr>
                            <tr style="border-bottom: 1px solid #eee;"><td style="padding: 12px; font-weight: bold;">4. Date of Birth</td><td style="padding: 12px;">${data.dob}</td></tr>
                            <tr style="border-bottom: 1px solid #eee;"><td style="padding: 12px; font-weight: bold;">5. Nationality / Religion</td><td style="padding: 12px;">${data.nationality} / ${data.religion}</td></tr>
                            <tr style="border-bottom: 1px solid #eee;"><td style="padding: 12px; font-weight: bold;">6. Class in which student last studied</td><td style="padding: 12px;">${data.class}</td></tr>
                            <tr style="border-bottom: 1px solid #eee;"><td style="padding: 12px; font-weight: bold;">7. Academic Year</td><td style="padding: 12px;">${data.academicYear}</td></tr>
                            <tr style="border-bottom: 1px solid #eee;"><td style="padding: 12px; font-weight: bold;">8. Whether qualified for promotion</td><td style="padding: 12px;">${data.promotionStatus}</td></tr>
                            <tr style="border-bottom: 1px solid #eee;"><td style="padding: 12px; font-weight: bold;">9. Reason for leaving school</td><td style="padding: 12px;">${data.reasonForLeaving}</td></tr>
                            <tr style="border-bottom: 1px solid #eee;"><td style="padding: 12px; font-weight: bold;">10. Date of issue of certificate</td><td style="padding: 12px;">${data.date}</td></tr>
                        </table>
                    </div>
                `;
            default: return '';
        }
    };

    return (
        <div className="space-y-6">
            <div className="bg-card border border-border rounded-xl p-6">
                <h3 className="text-lg font-bold mb-4">Generate Certificate</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
                    <div>
                        <label className="text-sm text-muted-foreground block mb-1">Certificate Type</label>
                        <select value={type} onChange={e => setType(e.target.value)} className="w-full bg-input border border-border rounded-lg px-3 py-2">
                            <option value="Bonafide">Bonafide Certificate</option>
                            <option value="Study">Study Certificate</option>
                            <option value="TC">Transfer Certificate (TC)</option>
                            <option value="Conduct">Conduct Certificate</option>
                        </select>
                    </div>
                    <div>
                        <label className="text-sm text-muted-foreground block mb-1">Remarks / Reason (Optional)</label>
                        <input value={reason} onChange={e => setReason(e.target.value)} placeholder="e.g. Applying for scholarship" className="w-full bg-input border border-border rounded-lg px-3 py-2" />
                    </div>
                    <button onClick={generate} className="px-6 py-2 bg-primary text-primary-foreground rounded-lg font-medium">Generate Preview</button>
                </div>
            </div>

            {previewData && (
                <div className="bg-white text-black p-8 rounded-xl shadow-lg border border-border max-w-3xl mx-auto">
                    <div className="text-center mb-8 border-b-2 border-black pb-4">
                        <h2 className="text-2xl font-bold uppercase">{previewData.schoolName}</h2>
                        <p className="text-sm mt-1">{previewData.schoolAddress}</p>
                    </div>

                    <h3 className="text-center text-xl font-bold underline mb-8 uppercase">{type} CERTIFICATE</h3>

                    <div className="text-lg leading-relaxed mb-12 min-h-[200px]" dangerouslySetInnerHTML={{ __html: getCertificateBody(type, previewData) }} />

                    <div className="flex justify-between items-end mt-12 pt-12">
                        <div>
                            <p>Date: {previewData.date}</p>
                        </div>
                        <div className="text-center">
                            <div className="w-48 border-t border-black mb-2"></div>
                            <p className="font-bold">Principal Signature</p>
                        </div>
                    </div>

                    <div className="mt-8 text-center print:hidden border-t pt-4">
                        <button onClick={handlePrint} className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium shadow-lg">Download / Print Certificate</button>
                    </div>
                </div>
            )}
        </div>
    );
}
