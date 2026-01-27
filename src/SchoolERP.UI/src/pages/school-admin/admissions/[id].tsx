import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '@/components/layout/Layout';
import ModuleGuard from '@/components/auth/ModuleGuard';
import api from '@/lib/axios';
import { ChevronLeft, User, Phone, MapPin, Calendar, FileText, CheckCircle, XCircle, AlertCircle, School } from 'lucide-react';
import Swal from 'sweetalert2';

interface Admission {
    admissionId: string;
    applicationNo: string;
    status: number;
    firstName: string;
    lastName: string;
    classApplied: string;
    academicYear: string;
    studentPhotoUrl?: string;
    gender: string;
    dateOfBirth: string;
    aadhaarNo: string;
    religion: string;
    community: string;

    fatherName: string;
    fatherMobile: string;
    fatherEmail: string;
    fatherOccupation: string;
    motherName: string;
    motherMobile: string;

    permanentAddress: string;
    permanentCity: string;
    permanentPincode: string;

    previousSchoolName: string;
    previousClass: string;
    tcNumber: string;

    createdAt: string;
}

const STATUS_MAP: Record<number, { label: string, color: string, icon: any }> = {
    0: { label: 'Draft', color: 'bg-gray-100 text-gray-700 border-gray-200', icon: FileText },
    1: { label: 'Submitted', color: 'bg-blue-100 text-blue-700 border-blue-200', icon: AlertCircle },
    2: { label: 'Verified', color: 'bg-orange-100 text-orange-700 border-orange-200', icon: CheckCircle },
    3: { label: 'Approved', color: 'bg-green-100 text-green-700 border-green-200', icon: CheckCircle },
    4: { label: 'Rejected', color: 'bg-red-100 text-red-700 border-red-200', icon: XCircle }
};

import AdmissionDocuments from '@/components/admissions/AdmissionDocuments';

export default function AdmissionDetails() {
    const router = useRouter();
    const { id } = router.query;
    const [admission, setAdmission] = useState<Admission | null>(null);
    const [loading, setLoading] = useState(true);
    const [view, setView] = useState('info');

    useEffect(() => {
        if (router.isReady && router.query.view) {
            setView(router.query.view as string);
        }
    }, [router.isReady, router.query]);

    useEffect(() => {
        if (id) fetchAdmission();
    }, [id]);

    const fetchAdmission = async () => {
        try {
            const res = await api.get(`/Admission/${id}`);
            setAdmission(res.data);
        } catch (error) {
            console.error("Failed to fetch admission", error);
            Swal.fire("Error", "Could not load admission details", "error");
        } finally {
            setLoading(false);
        }
    };

    // Approval Modal State
    const [showApproveModal, setShowApproveModal] = useState(false);
    const [classes, setClasses] = useState<any[]>([]);
    const [sections, setSections] = useState<any[]>([]);
    const [selectedClass, setSelectedClass] = useState<string>('');
    const [selectedSection, setSelectedSection] = useState<string>('');
    const [approving, setApproving] = useState(false);

    useEffect(() => {
        if (showApproveModal) {
            fetchClasses();
        }
    }, [showApproveModal]);

    useEffect(() => {
        if (selectedClass) {
            fetchSections(selectedClass);
        } else {
            setSections([]);
            setSelectedSection('');
        }
    }, [selectedClass]);

    const fetchClasses = async () => {
        try {
            const res = await api.get('/Academic/classes');
            setClasses(res.data);

            // Auto-select if matches applied class
            if (admission && !selectedClass) {
                const match = res.data.find((c: any) => c.className === admission.classApplied);
                if (match) setSelectedClass(match.classId);
            }
        } catch (error) {
            console.error("Failed to fetch classes", error);
        }
    };

    const fetchSections = async (classId: string) => {
        try {
            const res = await api.get(`/Academic/sections/${classId}`);
            setSections(res.data);
            if (res.data.length > 0) setSelectedSection(res.data[0].sectionId);
        } catch (error) {
            console.error("Failed to fetch sections", error);
        }
    };

    const handleApprove = async () => {
        if (!selectedClass || !selectedSection) {
            Swal.fire("Error", "Please select Class and Section", "error");
            return;
        }

        setApproving(true);
        try {
            await api.patch(`/Admission/${id}/status`, {
                status: 3, // Approved
                classId: selectedClass,
                sectionId: selectedSection
            });

            setShowApproveModal(false);
            Swal.fire({
                title: 'Success',
                text: 'Application Approved and Student Created!',
                icon: 'success',
                background: '#0F0F16',
                color: '#fff'
            });
            router.push('/school-admin/admissions');
        } catch (error: any) {
            console.error("Failed to approve", error);
            const errorMsg = error.response?.data?.Error || error.message || "Failed to approve";
            Swal.fire("Error", errorMsg, "error");
        } finally {
            setApproving(false);
        }
    };

    const updateStatus = async (newStatus: number, actionName: string) => {
        // Intercept Approve action
        if (newStatus === 3) {
            setShowApproveModal(true);
            return;
        }

        const result = await Swal.fire({
            title: `Confirm ${actionName}?`,
            text: `Are you sure you want to ${actionName.toLowerCase()} this application?`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: `Yes, ${actionName}`,
            confirmButtonColor: '#4F46E5',
            background: '#0F0F16',
            color: '#fff'
        });

        if (result.isConfirmed) {
            try {
                await api.patch(`/Admission/${id}/status`, { status: newStatus });
                Swal.fire({
                    title: 'Success',
                    text: `Application has been ${actionName.toLowerCase()}${actionName.endsWith('e') ? 'd' : 'ed'}!`,
                    icon: 'success',
                    background: '#0F0F16',
                    color: '#fff'
                });
                fetchAdmission(); // Reload to show new status
            } catch (error: any) {
                console.error("Failed to update status", error);
                const errorMsg = error.response?.data?.Error || error.message || "Failed to update status";
                Swal.fire("Error", errorMsg, "error");
            }
        }
    };

    if (loading) return (
        <ModuleGuard moduleName="Admissions"><Layout><div className="p-8 text-center">Loading...</div></Layout></ModuleGuard>
    );

    if (!admission) return (
        <ModuleGuard moduleName="Admissions"><Layout><div className="p-8 text-center">Admission not found</div></Layout></ModuleGuard>
    );

    const StatusBadge = STATUS_MAP[admission.status];
    const StatusIcon = StatusBadge.icon;

    return (
        <ModuleGuard moduleName="Admissions">
            <Layout>
                <div className="max-w-5xl mx-auto space-y-6 pb-12">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <button onClick={() => router.back()} className="p-2 hover:bg-muted rounded-full transition-colors">
                                <ChevronLeft size={24} className="text-muted-foreground" />
                            </button>
                            <div>
                                <h1 className="text-2xl font-bold text-foreground flex items-center gap-3">
                                    {admission.firstName} {admission.lastName}
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium border flex items-center gap-1.5 ${StatusBadge.color}`}>
                                        <StatusIcon size={12} /> {StatusBadge.label}
                                    </span>
                                </h1>
                                <p className="text-muted-foreground text-sm flex gap-4 mt-1">
                                    <span className="font-mono">{admission.applicationNo}</span>
                                    <span>•</span>
                                    <span>Class {admission.classApplied}</span>
                                    <span>•</span>
                                    <span>{admission.academicYear}</span>
                                </p>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-3">
                            {/* Submitted/Draft -> Verified */}
                            {(admission.status === 0 || admission.status === 1) && (
                                <button
                                    onClick={() => updateStatus(2, 'Verify')}
                                    className="px-6 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-medium transition-colors shadow-lg shadow-orange-500/20"
                                >
                                    Verify Documents
                                </button>
                            )}

                            {/* Verified -> Approve/Reject */}
                            {admission.status === 2 && (
                                <>
                                    <button
                                        onClick={() => updateStatus(4, 'Reject')}
                                        className="px-6 py-2.5 bg-destructive/10 hover:bg-destructive/20 text-destructive border border-destructive/50 rounded-lg font-medium transition-colors"
                                    >
                                        Reject
                                    </button>
                                    <button
                                        onClick={() => updateStatus(3, 'Approve')}
                                        className="px-6 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors shadow-lg shadow-green-600/20"
                                    >
                                        Approve & Admit
                                    </button>
                                </>
                            )}

                            {/* Allow Edit for all states (User Request) */}
                            <button
                                onClick={() => router.push(`/school-admin/admissions/edit/${id}`)}
                                className="px-6 py-2.5 bg-secondary hover:bg-secondary/80 text-secondary-foreground rounded-lg font-medium transition-colors border border-border"
                            >
                                Edit Application
                            </button>

                            {admission.status === 3 && (
                                <div className="px-6 py-2.5 bg-muted/50 text-muted-foreground rounded-lg font-medium border border-border">
                                    Admitted
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Tabs */}
                    <div className="flex items-center gap-6 border-b border-border mb-6">
                        <button
                            onClick={() => setView('info')}
                            className={`pb-3 px-1 text-sm font-medium transition-colors border-b-2 relative ${view === 'info' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
                        >
                            Admission Details
                        </button>
                        <button
                            onClick={() => setView('documents')}
                            className={`pb-3 px-1 text-sm font-medium transition-colors border-b-2 relative ${view === 'documents' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
                        >
                            Documents
                        </button>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        {/* Left Column: Photo & Key Details */}
                        <div className="lg:col-span-1 space-y-6">
                            <div className="bg-card border border-border rounded-2xl p-6 text-center">
                                <div className="w-48 h-48 mx-auto bg-muted rounded-xl mb-4 overflow-hidden shadow-sm">
                                    {admission.studentPhotoUrl ? (
                                        <img src={admission.studentPhotoUrl} alt="Student" className="w-full h-full object-cover" />
                                    ) : (
                                        <User className="w-20 h-20 text-muted-foreground m-auto mt-14" />
                                    )}
                                </div>
                                <h3 className="font-bold text-lg text-foreground">{admission.firstName} {admission.lastName}</h3>
                                <p className="text-muted-foreground text-sm mb-4">Applicant</p>

                                <div className="grid grid-cols-2 gap-2 text-left text-sm">
                                    <div className="p-3 bg-muted/30 rounded-lg">
                                        <p className="text-xs text-muted-foreground mb-1">Date of Birth</p>
                                        <p className="font-medium text-foreground">{new Date(admission.dateOfBirth).toLocaleDateString()}</p>
                                    </div>
                                    <div className="p-3 bg-muted/30 rounded-lg">
                                        <p className="text-xs text-muted-foreground mb-1">Gender</p>
                                        <p className="font-medium text-foreground">{admission.gender}</p>
                                    </div>
                                    <div className="p-3 bg-muted/30 rounded-lg col-span-2">
                                        <p className="text-xs text-muted-foreground mb-1">Aadhaar Number</p>
                                        <p className="font-mono font-medium text-foreground tracking-wider">{admission.aadhaarNo}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Right Column: Detailed Tabs */}
                        <div className="lg:col-span-2 space-y-6">
                            {view === 'info' ? (
                                <>
                                    {/* Parent Details */}
                                    <div className="bg-card border border-border rounded-2xl p-6">
                                        <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                                            <User size={20} className="text-primary" /> Parent Details
                                        </h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="space-y-3">
                                                <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Father</h4>
                                                <p className="text-foreground font-medium">{admission.fatherName}</p>
                                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                    <Phone size={14} /> {admission.fatherMobile}
                                                </div>
                                                <p className="text-sm text-muted-foreground">{admission.fatherOccupation}</p>
                                            </div>
                                            <div className="space-y-3">
                                                <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Mother</h4>
                                                <p className="text-foreground font-medium">{admission.motherName}</p>
                                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                    <Phone size={14} /> {admission.motherMobile}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="mt-6 pt-6 border-t border-border">
                                            <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-2 flex items-center gap-2">
                                                <MapPin size={16} /> Permanent Address
                                            </h4>
                                            <p className="text-foreground">{admission.permanentAddress}</p>
                                            <p className="text-muted-foreground text-sm">{admission.permanentCity} - {admission.permanentPincode}</p>
                                        </div>
                                    </div>

                                    {/* Academic History */}
                                    <div className="bg-card border border-border rounded-2xl p-6">
                                        <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                                            <School size={20} className="text-primary" /> Previous Education
                                        </h3>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <p className="text-xs text-muted-foreground">Previous School</p>
                                                <p className="font-medium text-foreground">{admission.previousSchoolName || 'N/A'}</p>
                                            </div>
                                            <div>
                                                <p className="text-xs text-muted-foreground">Last Class</p>
                                                <p className="font-medium text-foreground">{admission.previousClass || 'N/A'}</p>
                                            </div>
                                            <div>
                                                <p className="text-xs text-muted-foreground">TC Number</p>
                                                <p className="font-mono text-foreground">{admission.tcNumber || 'Pending'}</p>
                                            </div>
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <div className="bg-card border border-border rounded-2xl p-6">
                                    <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                                        <FileText size={20} className="text-primary" /> Admission Documents
                                    </h3>
                                    <AdmissionDocuments admissionId={id as string} />
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Approval Modal */}
                {showApproveModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
                        <div className="bg-card border border-border w-full max-w-md rounded-xl shadow-2xl p-6 animate-in zoom-in-95 duration-200">
                            <h2 className="text-xl font-bold mb-4">Approve & Admit Student</h2>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium mb-1">Select Class</label>
                                    <select
                                        className="w-full bg-muted border border-border rounded-lg p-2.5"
                                        value={selectedClass}
                                        onChange={(e) => setSelectedClass(e.target.value)}
                                    >
                                        <option value="">Select Class</option>
                                        {classes.map((c: any) => (
                                            <option key={c.classId} value={c.classId}>{c.className}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">Select Section</label>
                                    <select
                                        className="w-full bg-muted border border-border rounded-lg p-2.5"
                                        value={selectedSection}
                                        onChange={(e) => setSelectedSection(e.target.value)}
                                        disabled={!selectedClass}
                                    >
                                        <option value="">Select Section</option>
                                        {sections.map((s: any) => (
                                            <option key={s.sectionId} value={s.sectionId}>{s.sectionName}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            <div className="flex justify-end gap-3 mt-8">
                                <button
                                    onClick={() => setShowApproveModal(false)}
                                    className="px-4 py-2 text-muted-foreground hover:bg-muted rounded-lg"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleApprove}
                                    disabled={approving}
                                    className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium"
                                >
                                    {approving ? 'Allocating...' : 'Confirm Admission'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </Layout>
        </ModuleGuard>
    );
}
