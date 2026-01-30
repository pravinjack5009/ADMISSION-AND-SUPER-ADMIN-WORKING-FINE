import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Layout from '../../../components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
// import { Textarea } from '../../../components/ui/textarea'; // Assuming simple Input for address now or add later
import { Badge } from '../../../components/ui/badge';
import { Loader2, Upload, Save, User, FileText, CheckCircle } from 'lucide-react';
import { useToast } from '../../../components/ui/use-toast';
import staffService from '../../../services/staffService';
import hrmsService, { MasterDepartment, MasterDesignation, MasterEmploymentType, MasterQualification } from '../../../services/hrmsService';

export default function StaffRegister() {
    const router = useRouter();
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);

    // Masters Data
    const [departments, setDepartments] = useState<MasterDepartment[]>([]);
    const [designations, setDesignations] = useState<MasterDesignation[]>([]);
    const [qualifications, setQualifications] = useState<MasterQualification[]>([]);
    const [employmentTypes, setEmploymentTypes] = useState<MasterEmploymentType[]>([]);

    // Form State
    const [formData, setFormData] = useState({
        staffCode: '',
        staffName: '',
        gender: '',
        dateOfBirth: '',
        dateOfJoining: '',
        departmentId: '',
        designationId: '',
        qualificationId: '',
        employmentTypeId: '',
        mobile: '',
        email: '',
        currentAddress: '',
        permanentAddress: '',
        aadhaarNo: '',
        panNo: '',
        status: 0, // 0=Draft, 1=Active
        profilePhotoPath: '',
        documentPaths: '{}' // JSON string
    });

    // File Upload State
    const [photoFile, setPhotoFile] = useState<File | null>(null);
    const [docFiles, setDocFiles] = useState<{ [key: string]: File }>({});

    useEffect(() => {
        loadMasters();
        generateCode();
    }, []);

    const loadMasters = async () => {
        try {
            const [dept, desg, qual, emp] = await Promise.all([
                hrmsService.getDepartments(),
                hrmsService.getDesignations(),
                hrmsService.getQualifications(),
                hrmsService.getEmploymentTypes()
            ]);
            setDepartments(dept);
            setDesignations(desg);
            setQualifications(qual);
            setEmploymentTypes(emp);
        } catch (error) {
            console.error("Failed to load masters", error);
            toast({ title: "Error", description: "Failed to load master data", variant: "destructive" });
        }
    };

    const generateCode = async () => {
        try {
            const code = await staffService.generateCode();
            setFormData(prev => ({ ...prev, staffCode: code }));
        } catch (error) {
            console.error("Failed to generate code", error);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'photo' | 'doc', docName?: string) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            if (type === 'photo') {
                setPhotoFile(file);
                // Create preview URL
                const url = URL.createObjectURL(file);
                setFormData(prev => ({ ...prev, profilePhotoPath: url })); // Temporary preview
            } else if (docName) {
                setDocFiles(prev => ({ ...prev, [docName]: file }));
            }
        }
    };

    const validateForm = (status: number) => {
        const errors: string[] = [];
        if (!formData.staffName) errors.push("Staff Name is required");

        if (status === 1) { // Active requires strict validation
            if (!formData.mobile) errors.push("Mobile number is required");
            if (!formData.gender) errors.push("Gender is required");
            if (!formData.dateOfBirth) errors.push("Date of Birth is required");
            if (!formData.dateOfJoining) errors.push("Date of Joining is required");
            if (!formData.departmentId) errors.push("Department is required");
            if (!formData.designationId) errors.push("Designation is required");
            if (!formData.employmentTypeId) errors.push("Employment Type is required");
            if (!formData.email) errors.push("Email is required");
        }

        if (errors.length > 0) {
            errors.forEach(err => toast({ title: "Validation Error", description: err, variant: "destructive" }));
            return false;
        }
        return true;
    };

    const handleSubmit = async (status: number) => {
        if (!validateForm(status)) return;

        setLoading(true);
        try {
            // 1. Upload Photo if changed
            let photoPath = formData.profilePhotoPath;
            if (photoFile) {
                photoPath = await staffService.uploadFile(photoFile, 'photo');
            }

            // 2. Upload Documents
            const currentDocs = JSON.parse(formData.documentPaths || '{}');
            for (const [key, file] of Object.entries(docFiles)) {
                if (file) {
                    const path = await staffService.uploadFile(file, 'document');
                    currentDocs[key] = path;
                }
            }

            // 3. Submit Data
            const payload = {
                ...formData,
                status: status,
                profilePhotoPath: photoPath,
                documentPaths: JSON.stringify(currentDocs),
                // Convert IDs to int or null
                departmentId: formData.departmentId ? parseInt(formData.departmentId) : null,
                designationId: formData.designationId ? parseInt(formData.designationId) : null,
                qualificationId: formData.qualificationId ? parseInt(formData.qualificationId) : null,
                employmentTypeId: formData.employmentTypeId ? parseInt(formData.employmentTypeId) : null,
                // Dates
                dateOfBirth: formData.dateOfBirth ? new Date(formData.dateOfBirth) : null,
                dateOfJoining: formData.dateOfJoining ? new Date(formData.dateOfJoining) : null,
            };

            await staffService.register(payload);
            toast({ title: "Success", description: status === 1 ? "Staff Registered Successfully" : "Draft Saved Successfully" });
            router.push('/school-admin/staff');

        } catch (error) {
            console.error("Registration failed", error);
            toast({ title: "Error", description: "Registration failed. Check console for details.", variant: "destructive" });
        } finally {
            setLoading(false);
        }
    };

    return (
        <Layout>
            <Head><title>New Staff Registration | SchoolERP</title></Head>

            <div className="container mx-auto p-6 max-w-5xl space-y-8">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold bg-gradient-to-r from-teal-600 to-emerald-600 bg-clip-text text-transparent">Staff Registration</h1>
                        <p className="text-muted-foreground mt-1">Onboard new employees</p>
                    </div>
                    <div className="flex gap-4">
                        <Button variant="outline" onClick={() => handleSubmit(0)} disabled={loading}>
                            {loading ? <Loader2 className="animate-spin mr-2" /> : <FileText className="mr-2 h-4 w-4" />}
                            Save Draft
                        </Button>
                        <Button onClick={() => handleSubmit(1)} disabled={loading} className="bg-teal-600 hover:bg-teal-700">
                            {loading ? <Loader2 className="animate-spin mr-2" /> : <CheckCircle className="mr-2 h-4 w-4" />}
                            Submit & Activate
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Left Column: Photo & Basic Info */}
                    <div className="space-y-6">
                        <Card>
                            <CardHeader><CardTitle>Profile Photo</CardTitle></CardHeader>
                            <CardContent className="flex flex-col items-center gap-4">
                                <div className="h-40 w-40 rounded-full bg-gray-100 overflow-hidden border-2 border-dashed border-gray-300 flex items-center justify-center relative group">
                                    {formData.profilePhotoPath ? (
                                        <img src={formData.profilePhotoPath.startsWith('blob') ? formData.profilePhotoPath : `http://localhost:5001/${formData.profilePhotoPath}`} alt="Profile" className="h-full w-full object-cover" />
                                    ) : (
                                        <User className="h-20 w-20 text-gray-400" />
                                    )}
                                    <label className="absolute inset-0 flex items-center justify-center bg-black/50 text-white opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity">
                                        <Upload className="h-6 w-6" />
                                        <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileChange(e, 'photo')} />
                                    </label>
                                </div>
                                <p className="text-xs text-muted-foreground text-center">Click to upload image</p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader><CardTitle>Identity Proofs</CardTitle></CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <Label>Aadhaar Number</Label>
                                    <Input name="aadhaarNo" value={formData.aadhaarNo} onChange={handleInputChange} placeholder="xxxx-xxxx-xxxx" />
                                    <div className="mt-2 text-xs">
                                        <label className="cursor-pointer text-blue-600 hover:underline flex items-center gap-1">
                                            <Upload size={12} /> Upload Aadhaar Doc
                                            <input type="file" className="hidden" onChange={(e) => handleFileChange(e, 'doc', 'Aadhaar')} />
                                        </label>
                                        {docFiles['Aadhaar'] && <span className="text-green-600 ml-2">Selected</span>}
                                    </div>
                                </div>
                                <div>
                                    <Label>PAN Number</Label>
                                    <Input name="panNo" value={formData.panNo} onChange={handleInputChange} placeholder="ABCDE1234F" />
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Middle & Right: Details */}
                    <div className="md:col-span-2 space-y-6">
                        <Card>
                            <CardHeader><CardTitle>Personal Information</CardTitle></CardHeader>
                            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <Label>Full Name</Label>
                                    <Input name="staffName" value={formData.staffName} onChange={handleInputChange} required />
                                </div>
                                <div>
                                    <Label>Gender</Label>
                                    <select name="gender" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={formData.gender} onChange={handleInputChange}>
                                        <option value="">Select Gender</option>
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>
                                <div>
                                    <Label>Date of Birth</Label>
                                    <Input type="date" name="dateOfBirth" value={formData.dateOfBirth} onChange={handleInputChange} />
                                </div>
                                <div>
                                    <Label>Mobile</Label>
                                    <Input name="mobile" value={formData.mobile} onChange={handleInputChange} />
                                </div>
                                <div className="md:col-span-2">
                                    <Label>Email</Label>
                                    <Input type="email" name="email" value={formData.email} onChange={handleInputChange} />
                                </div>
                                <div className="md:col-span-2">
                                    <Label>Current Address</Label>
                                    <Input name="currentAddress" value={formData.currentAddress} onChange={handleInputChange} placeholder="House No, Street, City" />
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader><CardTitle>Professional Details</CardTitle></CardHeader>
                            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <Label>Employee Code (Auto)</Label>
                                    <Input name="staffCode" value={formData.staffCode} readOnly className="bg-gray-100 font-mono" />
                                </div>
                                <div>
                                    <Label>Date of Joining</Label>
                                    <Input type="date" name="dateOfJoining" value={formData.dateOfJoining} onChange={handleInputChange} />
                                </div>
                                <div>
                                    <Label>Department</Label>
                                    <select name="departmentId" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={formData.departmentId} onChange={handleInputChange}>
                                        <option value="">Select Department</option>
                                        {departments.map(d => <option key={d.id} value={d.id}>{d.departmentName}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <Label>Designation</Label>
                                    <select name="designationId" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={formData.designationId} onChange={handleInputChange}>
                                        <option value="">Select Designation</option>
                                        {designations.map(d => <option key={d.id} value={d.id}>{d.designationName}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <Label>Qualification</Label>
                                    <select name="qualificationId" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={formData.qualificationId} onChange={handleInputChange}>
                                        <option value="">Select Qualification</option>
                                        {qualifications.map(q => <option key={q.id} value={q.id}>{q.qualificationName}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <Label>Employment Type</Label>
                                    <select name="employmentTypeId" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={formData.employmentTypeId} onChange={handleInputChange}>
                                        <option value="">Select Type</option>
                                        {employmentTypes.map(e => <option key={e.id} value={e.id}>{e.typeName}</option>)}
                                    </select>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
