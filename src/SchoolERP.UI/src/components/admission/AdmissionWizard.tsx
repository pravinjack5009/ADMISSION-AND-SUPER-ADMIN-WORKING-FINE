import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { Check, ChevronRight, User, Book, FileText, Upload } from 'lucide-react';
import Swal from 'sweetalert2';
import { admissionService, AdmissionFormDTO } from '@/services/admissionService';

// Step Components (Placeholders for now, will implement active step logic)
import StepBasic from './StepBasic';
import StepPersonal from './StepPersonal';
import StepDocuments from './StepDocuments';
import StepReview from './StepReview';

export default function AdmissionWizard() {
    const router = useRouter();
    const [currentStep, setCurrentStep] = useState(1);
    const [loading, setLoading] = useState(false);

    // Global Form State
    const [formData, setFormData] = useState<Partial<AdmissionFormDTO>>({
        academicYearId: 0,
        admissionStatus: 0,
        firstName: '',
        lastName: '',
        gender: 'Male',
        // Initialize other defaults if needed
    });

    const [errors, setErrors] = useState<Record<string, string>>({});

    const steps = [
        { id: 1, label: 'Academic Details', icon: Book },
        { id: 2, label: 'Personal & Social', icon: User },
        { id: 3, label: 'Documents', icon: Upload },
        { id: 4, label: 'Review & Submit', icon: FileText },
    ];

    const validateStep = (step: number) => {
        const newErrors: Record<string, string> = {};
        let isValid = true;

        if (step === 1) {
            if (!formData.academicYearId) newErrors.academicYearId = 'Academic Year is required';
            if (!formData.classId) newErrors.classId = 'Class is required';
            if (!formData.sectionId) newErrors.sectionId = 'Section is required';
            if (!formData.enrollmentDate) newErrors.enrollmentDate = 'Admission Date is required';
        }

        if (step === 2) {
            if (!formData.firstName) newErrors.firstName = 'First Name is required';
            if (!formData.lastName) newErrors.lastName = 'Last Name is required';
            if (!formData.dateOfBirth) newErrors.dateOfBirth = 'Date of Birth is required';
            if (!formData.gender) newErrors.gender = 'Gender is required';
            // Optional validations can be added here
            if (!formData.religionId) newErrors.religionId = 'Religion is required';
            if (!formData.casteCategoryId) newErrors.casteCategoryId = 'Caste Category is required';
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            isValid = false;
            Swal.fire({
                icon: 'error',
                title: 'Validation Error',
                text: 'Please fill all required fields correctly.',
                toast: true,
                position: 'top-end',
                timer: 3000,
                showConfirmButton: false
            });
        } else {
            setErrors({});
        }

        return isValid;
    };

    const handleNext = () => {
        if (validateStep(currentStep)) {
            setCurrentStep(prev => Math.min(prev + 1, steps.length));
        }
    };

    const handleBack = () => {
        setCurrentStep(prev => Math.max(prev - 1, 1));
    };

    const handleSaveDraft = async () => {
        setLoading(true);
        try {
            const res = await admissionService.saveAdmission({ ...formData, admissionStatus: 0 });
            setFormData({ ...formData, studentId: res.data }); // Update ID on save
            Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: 'Draft Saved', timer: 2000, showConfirmButton: false });
        } catch (error) {
            Swal.fire('Error', 'Failed to save draft', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async () => {
        setLoading(true);
        try {
            await admissionService.saveAdmission({ ...formData, admissionStatus: 1 }); // 1 = Submitted
            Swal.fire('Success', 'Admission Submitted Successfully!', 'success')
                .then(() => router.push('/school-admin/students'));
        } catch (error: any) {
            console.error("Submission Error:", error);
            const msg = error?.response?.data?.message || error?.response?.data?.error || error?.message || "Unknown error";
            Swal.fire('Error', `Failed to submit: ${msg}`, 'error');
        } finally {
            setLoading(false);
        }
    };

    const updateData = (data: Partial<AdmissionFormDTO>) => {
        setFormData(prev => ({ ...prev, ...data }));
        // Clear errors for fields being updated
        if (Object.keys(errors).length > 0) {
            const newErrors = { ...errors };
            Object.keys(data).forEach(key => delete newErrors[key]);
            setErrors(newErrors);
        }
    };

    return (
        <div className="max-w-5xl mx-auto bg-card rounded-lg shadow border border-border min-h-[600px] flex flex-col">
            {/* Header / Stepper */}
            <div className="p-6 border-b bg-muted/20">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-bold">New Student Admission</h1>
                    <div className="flex gap-2">
                        <button onClick={handleSaveDraft} disabled={loading} className="px-4 py-2 text-sm border rounded bg-background hover:bg-muted">
                            Save Draft
                        </button>
                    </div>
                </div>

                <div className="flex items-center justify-between px-12 relative">
                    {/* Progress Line */}
                    <div className="absolute left-16 right-16 top-1/2 h-1 bg-muted -z-0">
                        <div className="h-full bg-primary transition-all duration-300" style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}></div>
                    </div>

                    {steps.map((step) => {
                        const Icon = step.icon;
                        const isCompleted = step.id < currentStep;
                        const isActive = step.id === currentStep;

                        return (
                            <div key={step.id} className="relative z-10 flex flex-col items-center gap-2">
                                <div className={`h-10 w-10 rounded-full flex items-center justify-center border-2 transition-colors ${isActive ? 'border-primary bg-primary text-primary-foreground' :
                                    isCompleted ? 'border-primary bg-primary text-primary-foreground' : 'border-muted-foreground bg-background text-muted-foreground'
                                    }`}>
                                    {isCompleted ? <Check size={20} /> : <Icon size={18} />}
                                </div>
                                <span className={`text-xs font-semibold ${isActive ? 'text-primary' : 'text-muted-foreground'}`}>{step.label}</span>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Content Area */}
            <div className="flex-1 p-8">
                {currentStep === 1 && <StepBasic data={formData} update={updateData} errors={errors} />}
                {currentStep === 2 && <StepPersonal data={formData} update={updateData} errors={errors} />}
                {currentStep === 3 && <StepDocuments data={formData} update={updateData} errors={errors} />}
                {currentStep === 4 && <StepReview data={formData} onSubmit={handleSubmit} loading={loading} />}
            </div>

            {/* Footer / Navigation */}
            <div className="p-6 border-t flex justify-between bg-muted/10">
                <button
                    onClick={handleBack}
                    disabled={currentStep === 1}
                    className="px-6 py-2 rounded border disabled:opacity-50"
                >
                    Back
                </button>

                {currentStep < steps.length ? (
                    <button
                        onClick={handleNext}
                        className="px-6 py-2 rounded bg-primary text-primary-foreground flex items-center gap-2"
                    >
                        Next Step <ChevronRight size={16} />
                    </button>
                ) : (
                    <button
                        onClick={handleSubmit}
                        disabled={loading}
                        className="px-8 py-2 rounded bg-green-600 text-white font-semibold flex items-center gap-2"
                    >
                        {loading ? 'Submitting...' : 'Submit Admission'}
                    </button>
                )}
            </div>
        </div>
    );
}
