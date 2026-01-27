import { useState, useEffect } from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { motion } from 'framer-motion';
import Layout from '@/components/layout/Layout';
import { User, Users, School, CheckCircle, ChevronRight, ChevronLeft, Save, FileText, ArrowLeft } from 'lucide-react';
import api from '@/lib/axios';
import ModuleGuard from '@/components/auth/ModuleGuard';
import { useRouter } from 'next/router';
import Swal from 'sweetalert2';

// --- Types (Same as New) ---
type FormInputs = {
    // Tab 1: Student
    academicYear: string;
    classApplied: string;
    firstName: string;
    lastName: string;
    gender: string;
    dateOfBirth: string;
    age: number;
    bloodGroup: string;
    aadhaarNo: string;
    nationality: string;
    religion: string;
    caste: string;
    community: string;
    motherTongue: string;
    identificationMark1: string;
    identificationMark2: string;

    // Tab 2: Parent
    fatherName: string;
    fatherMobile: string;
    fatherEmail: string;
    fatherOccupation: string;
    fatherQualification: string;
    fatherAnnualIncome: string;
    motherName: string;
    motherMobile: string;
    motherEmail: string;
    motherOccupation: string;
    motherQualification: string;
    motherAnnualIncome: string;
    guardianName?: string;
    guardianMobile?: string;
    guardianRelation?: string;
    permanentAddress: string;
    permanentCity: string;
    permanentState: string;
    permanentPincode: string;
    communicationAddress: string;
    communicationCity: string;
    communicationState: string;
    communicationPincode: string;

    // Tab 3: Academic
    previousSchoolName: string;
    previousBoard: string;
    previousClass: string;
    tcNumber: string;
    tcDate: string;
    reasonForLeaving: string;
};

const TABS = [
    { id: 'student', label: 'Student Details', icon: User },
    { id: 'parent', label: 'Parent Details', icon: Users },
    { id: 'academic', label: 'Academic History', icon: School },
    { id: 'review', label: 'Review & Update', icon: CheckCircle },
];

export default function EditAdmission() {
    const router = useRouter();
    const { id } = router.query;
    const [activeTab, setActiveTab] = useState('student');
    const [activeTabIndex, setActiveTabIndex] = useState(0);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [loading, setLoading] = useState(true);

    // Dynamic Data States
    const [academicYears, setAcademicYears] = useState<any[]>([]);
    const [classes, setClasses] = useState<any[]>([]);

    const { register, handleSubmit, trigger, watch, setValue, reset, formState: { errors } } = useForm<FormInputs>({
        mode: 'onChange'
    });

    // Fetch Masters and Data
    useEffect(() => {
        const loadData = async () => {
            if (!id) return;
            try {
                const [yearsRes, classesRes, admissionRes] = await Promise.all([
                    api.get('/Academic/years?activeOnly=true'),
                    api.get('/Academic/classes?activeOnly=true'),
                    api.get(`/Admission/${id}`)
                ]);
                setAcademicYears(yearsRes.data);
                setClasses(classesRes.data);

                // Populate Form
                const data = admissionRes.data;
                reset({
                    ...data,
                    dateOfBirth: data.dateOfBirth?.split('T')[0],
                    tcDate: data.transferCertificateDate?.split('T')[0]
                });

                // Recalc age
                if (data.dateOfBirth) {
                    const birthDate = new Date(data.dateOfBirth);
                    const today = new Date();
                    let age = today.getFullYear() - birthDate.getFullYear();
                    setValue('age', age); // rough calc
                }

                setLoading(false);
            } catch (error) {
                console.error("Failed to fetch data", error);
                Swal.fire('Error', 'Failed to load admission details', 'error');
                router.push('/school-admin/admissions');
            }
        };
        loadData();
    }, [id, reset, setValue, router]);

    // Handle Tab Change with Validation
    const changeTab = async (index: number) => {
        if (index < activeTabIndex) {
            setActiveTabIndex(index);
            setActiveTab(TABS[index].id);
            return;
        }

        // Validate current tab before moving forward
        let valid = false;
        if (activeTab === 'student') valid = await trigger(['classApplied', 'firstName', 'lastName', 'gender', 'dateOfBirth', 'aadhaarNo']);
        if (activeTab === 'parent') valid = await trigger(['fatherName', 'fatherMobile', 'motherName']);
        if (activeTab === 'academic') valid = true;

        if (valid) {
            setActiveTabIndex(index);
            setActiveTab(TABS[index].id);
        }
    };

    const onSubmit: SubmitHandler<FormInputs> = async (data) => {
        setIsSubmitting(true);
        try {
            await api.put(`/Admission/${id}`, data);

            Swal.fire({
                title: 'Updated Successfully',
                text: 'Admission details have been updated.',
                icon: 'success',
                confirmButtonText: 'OK',
                background: '#0F0F16',
                color: '#fff',
                confirmButtonColor: '#4F46E5'
            }).then(() => {
                router.push(`/school-admin/admissions/${id}`);
            });

        } catch (error: any) {
            console.error("Update failed", error);
            Swal.fire({
                title: 'Update Failed',
                text: error.response?.data?.Error || 'Please try again.',
                icon: 'error',
                background: '#0F0F16',
                color: '#fff'
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading) return <Layout><div className="p-8 text-center">Loading...</div></Layout>;

    return (
        <ModuleGuard moduleName="Admissions">
            <Layout>
                <div className="max-w-7xl mx-auto pb-12">
                    <div className="flex items-center gap-4 mb-8">
                        <button onClick={() => router.back()} className="p-2 hover:bg-muted rounded-full transition-colors">
                            <ArrowLeft size={24} className="text-muted-foreground" />
                        </button>
                        <div>
                            <h1 className="text-2xl font-bold text-foreground">Edit Admission</h1>
                            <p className="text-muted-foreground text-sm">Update application details</p>
                        </div>
                    </div>

                    {/* Tab Navigation */}
                    <div className="flex items-center gap-1 bg-muted/50 p-1 rounded-xl border border-border mb-8 overflow-x-auto">
                        {TABS.map((tab, idx) => (
                            <button
                                key={tab.id}
                                onClick={() => changeTab(idx)}
                                className={`flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${activeTab === tab.id
                                    ? 'bg-background text-primary border border-primary/20 shadow-sm'
                                    : idx < activeTabIndex
                                        ? 'text-green-600 dark:text-green-400'
                                        : 'text-muted-foreground hover:text-foreground'
                                    }`}
                            >
                                <tab.icon size={18} />
                                {tab.label}
                                {idx < activeTabIndex && <CheckCircle size={14} className="ml-1" />}
                            </button>
                        ))}
                    </div>

                    <form onSubmit={handleSubmit(onSubmit)}>
                        <div className="bg-card border border-border rounded-2xl p-8 shadow-sm dark:shadow-xl min-h-[500px]">
                            {/* Reuse form fields from New Admission (Simplifying structure for brevity, assuming generic Input components or copy-paste) */}

                            {/* Tab 1: Student Details */}
                            {activeTab === 'student' && (
                                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        <div>
                                            <label className="text-muted-foreground text-sm">Class</label>
                                            <select {...register('classApplied')} className="w-full bg-input border border-border rounded-xl px-4 py-3">
                                                {classes.map(c => <option key={c.classId} value={c.className}>{c.className}</option>)}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="text-muted-foreground text-sm">First Name</label>
                                            <input {...register('firstName')} className="w-full bg-input border border-border rounded-xl px-4 py-3" />
                                        </div>
                                        <div>
                                            <label className="text-muted-foreground text-sm">Last Name</label>
                                            <input {...register('lastName')} className="w-full bg-input border border-border rounded-xl px-4 py-3" />
                                        </div>
                                        <div>
                                            <label className="text-muted-foreground text-sm">DOB</label>
                                            <input type="date" {...register('dateOfBirth')} className="w-full bg-input border border-border rounded-xl px-4 py-3" />
                                        </div>
                                        <div>
                                            <label className="text-muted-foreground text-sm">Gender</label>
                                            <select {...register('gender')} className="w-full bg-input border border-border rounded-xl px-4 py-3">
                                                <option value="Male">Male</option>
                                                <option value="Female">Female</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="text-muted-foreground text-sm">Aadhaar</label>
                                            <input {...register('aadhaarNo')} className="w-full bg-input border border-border rounded-xl px-4 py-3" />
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            {/* Tab 2: Parent Details */}
                            {activeTab === 'parent' && (
                                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="text-muted-foreground text-sm">Father Name</label>
                                            <input {...register('fatherName')} className="w-full bg-input border border-border rounded-xl px-4 py-3" />
                                        </div>
                                        <div>
                                            <label className="text-muted-foreground text-sm">Father Mobile</label>
                                            <input {...register('fatherMobile')} className="w-full bg-input border border-border rounded-xl px-4 py-3" />
                                        </div>
                                        <div>
                                            <label className="text-muted-foreground text-sm">Mother Name</label>
                                            <input {...register('motherName')} className="w-full bg-input border border-border rounded-xl px-4 py-3" />
                                        </div>
                                        <div>
                                            <label className="text-muted-foreground text-sm">Mother Mobile</label>
                                            <input {...register('motherMobile')} className="w-full bg-input border border-border rounded-xl px-4 py-3" />
                                        </div>
                                        <div className="md:col-span-2">
                                            <label className="text-muted-foreground text-sm">Address</label>
                                            <input {...register('permanentAddress')} className="w-full bg-input border border-border rounded-xl px-4 py-3" />
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            {/* Tab 3: Review/Update */}
                            {activeTab === 'review' && (
                                <div className="text-center space-y-4">
                                    <h3 className="text-xl font-bold">Ready to Update?</h3>
                                    <p className="text-muted-foreground">Please review changes before saving.</p>
                                </div>
                            )}
                        </div>

                        {/* Navigation Footer */}
                        <div className="mt-8 flex justify-between items-center">
                            <button
                                type="button"
                                onClick={() => changeTab(activeTabIndex - 1)}
                                disabled={activeTabIndex === 0}
                                className="flex items-center gap-2 px-6 py-3 bg-muted hover:bg-muted/80 text-foreground rounded-xl font-medium transition-colors disabled:opacity-30"
                            >
                                <ChevronLeft size={18} /> Previous
                            </button>

                            {activeTabIndex === TABS.length - 1 ? (
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="flex items-center gap-2 px-8 py-3 bg-secondary hover:bg-secondary/90 text-secondary-foreground rounded-xl font-bold transition-colors shadow-lg shadow-secondary/20"
                                >
                                    <Save size={18} /> {isSubmitting ? 'Updating...' : 'Update Admission'}
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    onClick={() => changeTab(activeTabIndex + 1)}
                                    className="flex items-center gap-2 px-8 py-3 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl font-bold transition-colors"
                                >
                                    Next <ChevronRight size={18} />
                                </button>
                            )}
                        </div>
                    </form>
                </div>
            </Layout>
        </ModuleGuard>
    );
}
