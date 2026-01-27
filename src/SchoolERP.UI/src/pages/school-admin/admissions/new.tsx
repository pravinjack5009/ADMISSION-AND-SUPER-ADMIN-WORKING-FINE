import { useState, useEffect } from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';
import Layout from '@/components/layout/Layout';
import { User, Users, School, CheckCircle, ChevronRight, ChevronLeft, Save, Upload, Info, FileText, Calendar } from 'lucide-react';
import api from '@/lib/axios';
import ModuleGuard from '@/components/auth/ModuleGuard';
import { useRouter } from 'next/router';
import Swal from 'sweetalert2';

// --- Types ---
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

    // Tab 4: Docs
    // (Handled via separate state for previews, but form needs values)
    // We'll skip sending heavy files in JSON for this step and focus on UI behavior
};

const TABS = [
    { id: 'student', label: 'Student Details', icon: User },
    { id: 'parent', label: 'Parent Details', icon: Users },
    { id: 'academic', label: 'Academic History', icon: School },
    { id: 'docs', label: 'Documents', icon: FileText },
    { id: 'review', label: 'Review & Submit', icon: CheckCircle },
];

export default function NewAdmission() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState('student');
    const [activeTabIndex, setActiveTabIndex] = useState(0);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Photo Previews
    const [studentPhoto, setStudentPhoto] = useState<string | null>(null);
    const [fatherPhoto, setFatherPhoto] = useState<string | null>(null);
    const [motherPhoto, setMotherPhoto] = useState<string | null>(null);

    // Dynamic Data States
    const [academicYears, setAcademicYears] = useState<any[]>([]);
    const [classes, setClasses] = useState<any[]>([]);

    const { register, handleSubmit, trigger, watch, setValue, formState: { errors } } = useForm<FormInputs>({
        defaultValues: {
            nationality: 'Indian',
            permanentState: 'Tamil Nadu'
        },
        mode: 'onChange'
    });

    // Fetch Masters
    useEffect(() => {
        const fetchMasters = async () => {
            try {
                const [yearsRes, classesRes] = await Promise.all([
                    api.get('/Academic/years?activeOnly=true'),
                    api.get('/Academic/classes?activeOnly=true')
                ]);
                setAcademicYears(yearsRes.data);
                setClasses(classesRes.data);

                // Auto-select current year
                const currentYear = yearsRes.data.find((y: any) => y.isCurrent);
                if (currentYear) {
                    setValue('academicYear', currentYear.yearName);
                }
            } catch (error) {
                console.error("Failed to fetch masters", error);
            }
        };
        fetchMasters();
    }, [setValue]);

    // Auto-calculate Age
    const dob = watch('dateOfBirth');
    useEffect(() => {
        if (dob) {
            const birthDate = new Date(dob);
            const today = new Date();
            let age = today.getFullYear() - birthDate.getFullYear();
            const m = today.getMonth() - birthDate.getMonth();
            if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
                age--;
            }
            setValue('age', age);
        }
    }, [dob, setValue]);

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
        if (activeTab === 'parent') valid = await trigger(['fatherName', 'fatherMobile', 'motherName', 'permanentAddress', 'permanentPincode']);
        if (activeTab === 'academic') valid = true;

        if (activeTab === 'docs') {
            if (!studentPhoto || !fatherPhoto || !motherPhoto) {
                Swal.fire({
                    title: 'Photos Required',
                    text: 'Please upload Student, Father, and Mother photos to proceed.',
                    icon: 'warning',
                    background: '#0F0F16',
                    color: '#fff',
                    confirmButtonColor: '#4F46E5'
                });
                valid = false;
            } else {
                valid = true;
            }
        }

        if (valid) {
            setActiveTabIndex(index);
            setActiveTab(TABS[index].id);
        }
    };

    // Handle Form Errors (e.g. on Submit) to switch to correct tab
    const onFormError = (errors: any) => {
        const studentFields = ['classApplied', 'firstName', 'lastName', 'gender', 'dateOfBirth', 'aadhaarNo', 'nationality', 'religion', 'community'];
        const parentFields = ['fatherName', 'fatherMobile', 'motherName', 'fatherEmail', 'motherEmail', 'permanentAddress', 'permanentPincode'];

        const hasStudentError = Object.keys(errors).some(k => studentFields.includes(k));
        const hasParentError = Object.keys(errors).some(k => parentFields.includes(k));

        if (hasStudentError) {
            setActiveTab('student');
            setActiveTabIndex(0);
        } else if (hasParentError) {
            setActiveTab('parent');
            setActiveTabIndex(1);
        }
    };

    // Handle Enter Key Navigation
    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            const form = e.currentTarget.closest('form');
            if (form) {
                const index = Array.prototype.indexOf.call(form, e.target);
                const nextElement = form.elements[index + 1] as HTMLElement;
                if (nextElement) {
                    nextElement.focus();
                }
            }
        }
    };

    const onSubmit: SubmitHandler<FormInputs> = async (data) => {
        setIsSubmitting(true);
        try {
            // Append Photos (Base64 placeholder logic)
            const payload = { ...data, studentPhotoUrl: studentPhoto, fatherPhotoUrl: fatherPhoto, motherPhotoUrl: motherPhoto };

            await api.post('/Admission', payload);

            Swal.fire({
                title: 'Application Submitted Successfully',
                text: 'Your admission application has been submitted successfully.',
                icon: 'success',
                confirmButtonText: 'OK',
                background: '#0F0F16',
                color: '#fff',
                confirmButtonColor: '#4F46E5'
            }).then(() => {
                router.push('/school-admin/admissions');
            });

        } catch (error: any) {
            console.error("Submission failed", error);
            const errorMsg = error.response?.data?.Error || 'Please check the details and try again.';
            Swal.fire({
                title: 'Submission Failed',
                text: errorMsg,
                icon: 'error',
                background: '#0F0F16',
                color: '#fff'
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, setter: (val: string) => void) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > 2 * 1024 * 1024) { // 2MB
                alert("File too large");
                return;
            }
            const reader = new FileReader();
            reader.onloadend = () => {
                setter(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    return (
        <ModuleGuard moduleName="Admissions">
            <Layout>
                <div className="max-w-7xl mx-auto pb-12">
                    {/* Header */}
                    <div className="flex justify-between items-center mb-8">
                        <div>
                            <h1 className="text-2xl font-bold text-foreground mb-1">New Admission</h1>
                            <p className="text-muted-foreground text-sm">Academic Session 2024-2025</p>
                        </div>
                        <div className="flex gap-2">
                            {/* Breadcrumb or Back */}
                        </div>
                    </div>

                    {/* Tab Navigation */}
                    <div className="flex items-center gap-1 bg-muted/50 p-1 rounded-xl border border-border mb-8 overflow-x-auto shadow-sm dark:shadow-none">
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

                    {/* Form Content */}
                    <form onSubmit={handleSubmit(onSubmit, onFormError)} onKeyDown={handleKeyDown}>
                        <div className="bg-card border border-border rounded-2xl p-8 shadow-sm dark:shadow-xl min-h-[600px] transition-colors duration-300">
                            {/* Tab 1: Student Details */}
                            {activeTab === 'student' && (
                                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
                                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                                        <div className="md:col-span-1">
                                            <label className="block text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-2">Class Applying For *</label>
                                            <select {...register('classApplied', { required: "Class is required" })} className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-ring transition-colors">
                                                <option value="">Select Class</option>
                                                {classes.map(c => (
                                                    <option key={c.classId} value={c.className}>Class {c.className}</option>
                                                ))}
                                            </select>
                                            {errors.classApplied && <span className="text-xs text-destructive">{errors.classApplied.message}</span>}
                                        </div>
                                        <div className="md:col-span-1">
                                            <label className="block text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-2">Academic Year</label>
                                            <select {...register('academicYear', { required: "Year is required" })} className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-ring transition-colors">
                                                {academicYears.length === 0 && <option value="2024-2025">2024-2025</option>}
                                                {academicYears.map(y => (
                                                    <option key={y.academicYearId} value={y.yearName}>{y.yearName}{y.isCurrent ? ' (Current)' : ''}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>

                                    <div className="h-px bg-border" />

                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        <div className="space-y-1">
                                            <label className="text-muted-foreground text-sm">First Name *</label>
                                            <input {...register('firstName', { required: "First Name is required", minLength: { value: 2, message: "Min 2 chars" } })} className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground focus:border-ring focus:outline-none transition-colors" />
                                            {errors.firstName && <span className="text-xs text-destructive">{errors.firstName.message}</span>}
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-muted-foreground text-sm">Last Name *</label>
                                            <input {...register('lastName', { required: "Last Name is required", minLength: { value: 1, message: "Min 1 char" } })} className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground focus:border-ring focus:outline-none transition-colors" />
                                            {errors.lastName && <span className="text-xs text-destructive">{errors.lastName.message}</span>}
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-muted-foreground text-sm">Gender *</label>
                                            <select {...register('gender', { required: "Gender is required" })} className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-ring transition-colors">
                                                <option value="">Select</option>
                                                <option value="Male">Male</option>
                                                <option value="Female">Female</option>
                                                <option value="Other">Other</option>
                                            </select>
                                            {errors.gender && <span className="text-xs text-destructive">{errors.gender.message}</span>}
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-muted-foreground text-sm">Date of Birth *</label>
                                            <input type="date" {...register('dateOfBirth', { required: "Date of Birth is required" })} className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground focus:border-ring transition-colors" />
                                            {errors.dateOfBirth && <span className="text-xs text-destructive">{errors.dateOfBirth.message}</span>}
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-muted-foreground text-sm">Age</label>
                                            <input {...register('age')} disabled className="w-full bg-muted border border-border rounded-xl px-4 py-3 text-muted-foreground cursor-not-allowed transition-colors" />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-muted-foreground text-sm">Blood Group</label>
                                            <select {...register('bloodGroup')} className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground focus:border-ring">
                                                <option value="">Select</option>
                                                {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(b => <option key={b} value={b}>{b}</option>)}
                                            </select>
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-muted-foreground text-sm">Aadhaar No * (12 Digits)</label>
                                            <input
                                                {...register('aadhaarNo', {
                                                    required: "Aadhaar is required",
                                                    pattern: { value: /^[2-9]{1}[0-9]{11}$/, message: "Invalid Aadhaar Number" }
                                                })}
                                                maxLength={12}
                                                className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground font-mono tracking-wider transition-colors"
                                                placeholder="XXXX XXXX XXXX"
                                            />
                                            {errors.aadhaarNo && <span className="text-xs text-destructive">{errors.aadhaarNo.message}</span>}
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-muted-foreground text-sm">Nationality</label>
                                            <input {...register('nationality')} className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground focus:border-ring" />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-muted-foreground text-sm">Religion</label>
                                            <select {...register('religion')} className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground focus:border-ring">
                                                <option value="Hindu">Hindu</option>
                                                <option value="Muslim">Muslim</option>
                                                <option value="Christian">Christian</option>
                                                <option value="Sikh">Sikh</option>
                                                <option value="Other">Other</option>
                                            </select>
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-muted-foreground text-sm">Community</label>
                                            <select {...register('community')} className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground focus:border-ring">
                                                <option value="General">General</option>
                                                <option value="OBC">OBC</option>
                                                <option value="SC">SC</option>
                                                <option value="ST">ST</option>
                                            </select>
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            {/* Tab 2: Parent Details */}
                            {activeTab === 'parent' && (
                                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        {/* Father */}
                                        <div className="space-y-4 p-4 bg-muted/20 rounded-2xl border border-border">
                                            <h3 className="font-bold text-primary">Father Details</h3>
                                            <div className="space-y-3">
                                                <div className="space-y-1">
                                                    <input {...register('fatherName', { required: "Father Name is required" })} placeholder="Father Name *" className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground" />
                                                    {errors.fatherName && <span className="text-xs text-destructive ml-1">{errors.fatherName.message}</span>}
                                                </div>
                                                <div className="space-y-1">
                                                    <input {...register('fatherMobile', {
                                                        required: "Mobile is required",
                                                        pattern: { value: /^[6-9]\d{9}$/, message: "Invalid Mobile Number" }
                                                    })} placeholder="Mobile Number *" maxLength={10} className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground" />
                                                    {errors.fatherMobile && <span className="text-xs text-destructive ml-1">{errors.fatherMobile.message}</span>}
                                                </div>
                                                <div className="space-y-1">
                                                    <input {...register('fatherEmail', {
                                                        pattern: { value: /^\S+@\S+\.\S+$/, message: "Invalid Email" }
                                                    })} placeholder="Email ID" className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground" />
                                                    {errors.fatherEmail && <span className="text-xs text-destructive ml-1">{errors.fatherEmail.message}</span>}
                                                </div>
                                                <input {...register('fatherOccupation')} placeholder="Occupation" className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground" />
                                                <input {...register('fatherAnnualIncome')} placeholder="Annual Income" className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground" />
                                            </div>
                                        </div>
                                        {/* Mother */}
                                        <div className="space-y-4 p-4 bg-muted/20 rounded-2xl border border-border">
                                            <h3 className="font-bold text-primary">Mother Details</h3>
                                            <div className="space-y-3">
                                                <div className="space-y-1">
                                                    <input {...register('motherName', { required: "Mother Name is required" })} placeholder="Mother Name *" className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground" />
                                                    {errors.motherName && <span className="text-xs text-destructive ml-1">{errors.motherName.message}</span>}
                                                </div>
                                                <div className="space-y-1">
                                                    <input {...register('motherMobile', {
                                                        pattern: { value: /^[6-9]\d{9}$/, message: "Invalid Mobile Number" }
                                                    })} placeholder="Mobile Number" maxLength={10} className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground" />
                                                    {errors.motherMobile && <span className="text-xs text-destructive ml-1">{errors.motherMobile.message}</span>}
                                                </div>
                                                <div className="space-y-1">
                                                    <input {...register('motherEmail', {
                                                        pattern: { value: /^\S+@\S+\.\S+$/, message: "Invalid Email" }
                                                    })} placeholder="Email ID" className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground" />
                                                    {errors.motherEmail && <span className="text-xs text-destructive ml-1">{errors.motherEmail.message}</span>}
                                                </div>
                                                <input {...register('motherOccupation')} placeholder="Occupation" className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground" />
                                                <input {...register('motherAnnualIncome')} placeholder="Annual Income" className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground" />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Address */}
                                    <div className="space-y-4">
                                        <h3 className="font-bold text-foreground border-b border-border pb-2">Permanent Address</h3>
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                            <div className="md:col-span-3 space-y-1">
                                                <input {...register('permanentAddress', { required: "Address is required", minLength: { value: 5, message: "Address too short" } })} placeholder="Street Address / Door No *" className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground" />
                                                {errors.permanentAddress && <span className="text-xs text-destructive ml-1">{errors.permanentAddress.message}</span>}
                                            </div>
                                            <input {...register('permanentCity')} placeholder="City" className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground" />
                                            <input {...register('permanentState')} placeholder="State" className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground" />
                                            <div className="space-y-1">
                                                <input {...register('permanentPincode', {
                                                    required: "Pincode is required",
                                                    pattern: { value: /^[1-9][0-9]{5}$/, message: "Invalid Pincode" }
                                                })} placeholder="Pincode" maxLength={6} className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground" />
                                                {errors.permanentPincode && <span className="text-xs text-destructive ml-1">{errors.permanentPincode.message}</span>}
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            {/* Tab 3: Academic */}
                            {activeTab === 'academic' && (
                                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
                                    <h3 className="text-xl font-bold text-foreground">Previous Education Details</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-1">
                                            <label className="text-muted-foreground text-sm">Previous School Name</label>
                                            <input {...register('previousSchoolName')} className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-ring" />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-muted-foreground text-sm">Board / Medium</label>
                                            <input {...register('previousBoard')} className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-ring" />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-muted-foreground text-sm">Last Class Studied</label>
                                            <input {...register('previousClass')} className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-ring" />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-muted-foreground text-sm">Transfer Certificate (TC) No</label>
                                            <input {...register('tcNumber')} className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-ring" />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-muted-foreground text-sm">TC Date</label>
                                            <input type="date" {...register('tcDate')} className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-ring" />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-muted-foreground text-sm">Reason for Leaving</label>
                                            <input {...register('reasonForLeaving')} className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-ring" />
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            {/* Tab 4: Docs */}
                            {activeTab === 'docs' && (
                                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
                                    <h3 className="text-xl font-bold text-foreground">Document & Photo Uploads</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        {/* Student Photo */}
                                        <div className="bg-card border border-border rounded-2xl p-6 text-center hover:border-primary transition-colors group">
                                            <div className="w-32 h-32 mx-auto bg-muted rounded-full overflow-hidden mb-4 border-2 border-dashed border-muted-foreground group-hover:border-primary">
                                                {studentPhoto ? <img src={studentPhoto} className="w-full h-full object-cover" /> : <User className="w-12 h-12 text-muted-foreground m-auto mt-8" />}
                                            </div>
                                            <label className="block">
                                                <span className="sr-only">Choose profile photo</span>
                                                <input type="file" onChange={(e) => handleFileChange(e, setStudentPhoto)} className="block w-full text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90" />
                                            </label>
                                            <p className="text-xs text-muted-foreground mt-2">Student Photo *</p>
                                        </div>
                                        {/* Father Photo */}
                                        <div className="bg-card border border-border rounded-2xl p-6 text-center hover:border-primary transition-colors group">
                                            <div className="w-32 h-32 mx-auto bg-muted rounded-full overflow-hidden mb-4 border-2 border-dashed border-muted-foreground group-hover:border-primary">
                                                {fatherPhoto ? <img src={fatherPhoto} className="w-full h-full object-cover" /> : <User className="w-12 h-12 text-muted-foreground m-auto mt-8" />}
                                            </div>
                                            <label className="block">
                                                <input type="file" onChange={(e) => handleFileChange(e, setFatherPhoto)} className="block w-full text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90" />
                                            </label>
                                            <p className="text-xs text-muted-foreground mt-2">Father Photo *</p>
                                        </div>
                                        {/* Mother Photo */}
                                        <div className="bg-card border border-border rounded-2xl p-6 text-center hover:border-primary transition-colors group">
                                            <div className="w-32 h-32 mx-auto bg-muted rounded-full overflow-hidden mb-4 border-2 border-dashed border-muted-foreground group-hover:border-primary">
                                                {motherPhoto ? <img src={motherPhoto} className="w-full h-full object-cover" /> : <User className="w-12 h-12 text-muted-foreground m-auto mt-8" />}
                                            </div>
                                            <label className="block">
                                                <input type="file" onChange={(e) => handleFileChange(e, setMotherPhoto)} className="block w-full text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90" />
                                            </label>
                                            <p className="text-xs text-muted-foreground mt-2">Mother Photo *</p>
                                        </div>
                                    </div>

                                    <div className="mt-8">
                                        <h4 className="text-foreground font-medium mb-4">Certificates</h4>
                                        <div className="space-y-2">
                                            {['Birth Certificate', 'Aadhaar Card', 'Transfer Certificate', 'Community Certificate'].map(doc => (
                                                <div key={doc} className="flex items-center justify-between p-4 bg-muted/20 rounded-xl border border-border">
                                                    <div className="flex items-center gap-3">
                                                        <FileText className="text-primary" />
                                                        <span className="text-foreground text-sm">{doc}</span>
                                                    </div>
                                                    <button type="button" className="text-xs bg-muted px-3 py-1.5 rounded-lg text-foreground hover:bg-muted/80">Upload</button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            {/* Tab 5: Review */}
                            {activeTab === 'review' && (
                                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
                                    <h3 className="text-xl font-bold text-foreground text-center">Review Application</h3>
                                    <div className="bg-card border border-border rounded-2xl p-8 space-y-6 text-sm">
                                        <div className="flex items-center justify-center gap-6 mb-8">
                                            {studentPhoto && <img src={studentPhoto} className="w-24 h-24 rounded-full border-2 border-border object-cover" />}
                                            <div className="text-left">
                                                <h2 className="text-2xl font-bold text-foreground">{watch('firstName')} {watch('lastName')}</h2>
                                                <p className="text-muted-foreground">Class {watch('classApplied')} • {watch('academicYear')}</p>
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-y-4 gap-x-8">
                                            <div><span className="text-muted-foreground block text-xs">Aadhaar</span> <span className="text-foreground">{watch('aadhaarNo')}</span></div>
                                            <div><span className="text-muted-foreground block text-xs">DOB</span> <span className="text-foreground">{watch('dateOfBirth')} ({watch('age')} Yrs)</span></div>
                                            <div><span className="text-muted-foreground block text-xs">Father</span> <span className="text-foreground">{watch('fatherName')}</span></div>
                                            <div><span className="text-muted-foreground block text-xs">Mobile</span> <span className="text-foreground">{watch('fatherMobile')}</span></div>
                                            <div className="col-span-2"><span className="text-muted-foreground block text-xs">Address</span> <span className="text-foreground">{watch('permanentAddress')}, {watch('permanentCity')} - {watch('permanentPincode')}</span></div>
                                        </div>
                                    </div>
                                    <div className="flex justify-center">
                                        <p className="text-muted-foreground text-xs">I hereby declare that the details furnished above are true to the best of my knowledge.</p>
                                    </div>
                                </motion.div>
                            )}
                        </div>

                        {/* Navigation Footer */}
                        <div className="mt-8 flex justify-between items-center">
                            <button
                                type="button"
                                onClick={() => changeTab(activeTabIndex - 1)}
                                disabled={activeTabIndex === 0}
                                className="flex items-center gap-2 px-6 py-3 bg-muted hover:bg-muted/80 text-foreground rounded-xl font-medium transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                            >
                                <ChevronLeft size={18} /> Previous
                            </button>

                            {activeTabIndex === TABS.length - 1 ? (
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="flex items-center gap-2 px-8 py-3 bg-secondary hover:bg-secondary/90 text-secondary-foreground rounded-xl font-bold transition-colors shadow-lg shadow-secondary/20 disabled:scale-100 disabled:opacity-70"
                                >
                                    <Save size={18} /> {isSubmitting ? 'Submitting...' : 'Submit Application'}
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    onClick={() => changeTab(activeTabIndex + 1)}
                                    className="flex items-center gap-2 px-8 py-3 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl font-bold transition-colors shadow-lg shadow-primary/20"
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
