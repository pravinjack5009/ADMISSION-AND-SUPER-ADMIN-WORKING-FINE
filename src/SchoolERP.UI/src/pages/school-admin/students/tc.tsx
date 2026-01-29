import { useState, useEffect } from 'react';
import Layout from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Search, FileText, Printer, CheckCircle, AlertCircle } from 'lucide-react';
import { admissionService } from '@/services/admissionService';
import { tcService, TCRequestModel } from '@/services/tcService';
import Swal from 'sweetalert2';
import { useForm } from 'react-hook-form';

export default function TCManagementPage() {
    const [activeTab, setActiveTab] = useState('issue');
    const [students, setStudents] = useState<any[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedStudent, setSelectedStudent] = useState<any>(null);
    const [selectedTC, setSelectedTC] = useState<any>(null);
    const [tcHistory, setTcHistory] = useState<any[]>([]);
    const [nextTCNumber, setNextTCNumber] = useState('');

    // Form handling
    const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<TCRequestModel>();

    const [user, setUser] = useState<any>(null);

    useEffect(() => {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            setUser(JSON.parse(userStr));
        }
    }, []);

    useEffect(() => {
        if (activeTab === 'history') {
            loadHistory();
        }
    }, [activeTab]);

    const loadHistory = async () => {
        try {
            const data = await tcService.getHistory();
            setTcHistory(data);
        } catch (error) {
            console.error("Failed to load TC history", error);
        }
    };

    const handleSearch = async () => {
        if (!searchQuery) return;
        try {
            // Reusing admissionService to find students. Need a better search that includes active status?
            // Assuming GetStudents returns active students by default or we filter on client.
            // Or we should update GetStudents to allow filtering by Name/AdmNo.
            // For now, let's assume we fetch all and filter client side (not efficient but workaround)
            // Ideally: await admissionService.searchStudents(searchQuery);
            const allStudents = await admissionService.getStudents();
            // Simple client side filter for demo
            const filtered = allStudents.filter((s: any) =>
                (s.firstName && s.firstName.toLowerCase().includes(searchQuery.toLowerCase())) ||
                (s.admissionNo && s.admissionNo.includes(searchQuery))
            );
            setStudents(filtered);
        } catch (error) {
            console.error("Search failed", error);
        }
    };

    const handleSelectStudent = async (student: any) => {
        setSelectedStudent(student);
        try {
            const nextNo = await tcService.getNextTCNumber();
            setNextTCNumber(nextNo);
            setValue('tcNumber', nextNo);
            setValue('studentId', student.studentId);
            setValue('dateOfIssue', new Date().toISOString().split('T')[0]);
            setValue('lastClassStudied', student.className);
        } catch (error) {
            console.error("Failed to get next TC number", error);
        }
    };

    const onSubmitTC = async (data: TCRequestModel) => {
        try {
            // Ensure boolean conversions
            data.isPromoted = Boolean(data.isPromoted);
            data.duesCleared = Boolean(data.duesCleared);

            await tcService.generateTC(data);
            Swal.fire('Success', 'Transfer Certificate Generated Successfully', 'success');
            setSelectedStudent(null);
            reset();
            setStudents([]);
            loadHistory();
            setActiveTab('history');
        } catch (error: any) {
            Swal.fire('Error', error.response?.data?.message || 'Failed to generate TC', 'error');
        }
    };

    return (
        <Layout>
            <style jsx global>{`
                @media print {
                    @page { margin: 0; }
                    body { visibility: hidden; }
                    #certificate-print-area-container { 
                        visibility: visible;
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: 100%;
                        height: 100%;
                        z-index: 9999;
                        background: white;
                        margin: 0;
                        padding: 0;
                    }
                    #certificate-print-area-container * {
                        visibility: visible;
                    }
                    /* Turn off shadows and borders for print clean look if needed, though sometimes desired */
                    .print-clean-border {
                        border: none !important;
                        box-shadow: none !important;
                    }
                }
            `}</style>
            <div className="p-6">
                {selectedTC ? (
                    <div className="space-y-6">
                        <div className="flex justify-between items-center no-print">
                            <Button variant="outline" onClick={() => setSelectedTC(null)}>
                                &larr; Back to History
                            </Button>
                            <Button onClick={() => window.print()}>
                                <Printer className="mr-2 h-4 w-4" /> Print Certificate
                            </Button>
                        </div>

                        <div id="certificate-print-area-container">
                            <Card className="max-w-3xl mx-auto border-2 border-primary/20 shadow-lg print-clean-border bg-white h-full">
                                <CardContent className="p-12 space-y-8 text-center" id="certificate-print-area">
                                    {/* Header */}
                                    <div className="space-y-2">
                                        <h1 className="text-4xl font-serif font-bold text-primary uppercase">
                                            {user?.schoolName || "SCHOOL NAME HERE"}
                                        </h1>
                                        <p className="text-muted-foreground">Address Line 1, City, State, Pin Code</p>
                                        <div className="border-b-2 border-primary w-24 mx-auto pt-4"></div>
                                    </div>

                                    {/* Title */}
                                    <div className="pt-8 pb-4">
                                        <h2 className="text-3xl font-serif font-bold uppercase tracking-widest decoration-double underline decoration-primary">Transfer Certificate</h2>
                                    </div>

                                    {/* Meta */}
                                    <div className="flex justify-between font-mono text-sm border-b pb-4">
                                        <p>TC Number: <strong>{selectedTC.tcNumber}</strong></p>
                                        <p>Date: <strong>{new Date(selectedTC.dateOfIssue).toLocaleDateString()}</strong></p>
                                    </div>

                                    {/* Body */}
                                    <div className="text-left space-y-6 text-lg leading-relaxed font-serif px-8">
                                        <p>
                                            This is to certify that <strong>{selectedTC.studentName}</strong>,
                                        </p>
                                        <p>
                                            Admission Number <strong>{selectedTC.admissionNo}</strong>, has been a student of this institution.
                                        </p>
                                        <p>
                                            He/She has completed/studied up to Class <strong>{selectedTC.lastClassStudied || 'N/A'}</strong>.
                                        </p>
                                        <p>
                                            He/She has paid all dues: <strong>{selectedTC.duesCleared ? 'Yes' : 'No'}</strong>.
                                        </p>
                                        <p>
                                            General Conduct: <strong>{selectedTC.conduct || 'Good'}</strong>.
                                        </p>
                                        <p>
                                            Reason for leaving: <strong>{selectedTC.reasonForLeaving}</strong>.
                                        </p>
                                        <p>
                                            Remarks: <strong>{selectedTC.remarks || 'None'}</strong>.
                                        </p>
                                    </div>

                                    {/* Footer */}
                                    <div className="flex justify-between items-end pt-24 px-8">
                                        <div className="text-center">
                                            <p className="font-bold border-t border-black px-8 pt-2">Class Teacher</p>
                                        </div>
                                        <div className="text-center">
                                            <div className="h-16"></div> {/* Seal space */}
                                            <p className="font-bold border-t border-black px-8 pt-2">Principal Signature</p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                ) : (
                    <>
                        <h1 className="text-3xl font-bold mb-6">Student TC Management</h1>

                        <Tabs value={activeTab} onValueChange={setActiveTab}>
                            <TabsList className="mb-4">
                                <TabsTrigger value="issue">Issue TC</TabsTrigger>
                                <TabsTrigger value="history">TC History</TabsTrigger>
                            </TabsList>

                            <TabsContent value="issue">
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    {/* Left: Search */}
                                    <div className="md:col-span-1 space-y-4">
                                        <Card>
                                            <CardHeader>
                                                <CardTitle>Search Student</CardTitle>
                                            </CardHeader>
                                            <CardContent>
                                                <div className="flex gap-2 mb-4">
                                                    <Input
                                                        placeholder="Name or Adm No"
                                                        value={searchQuery}
                                                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                                                    />
                                                    <Button onClick={handleSearch}><Search size={16} /></Button>
                                                </div>
                                                <div className="max-h-[500px] overflow-auto space-y-2">
                                                    {students.map(student => (
                                                        <div
                                                            key={student.studentId}
                                                            className={`p-3 border rounded cursor-pointer hover:bg-gray-50 ${selectedStudent?.studentId === student.studentId ? 'border-blue-500 bg-blue-50' : ''}`}
                                                            onClick={() => handleSelectStudent(student)}
                                                        >
                                                            <div className="font-bold">{student.firstName} {student.lastName}</div>
                                                            <div className="text-sm text-gray-500">{student.admissionNo} - {student.className}</div>
                                                        </div>
                                                    ))}
                                                    {students.length === 0 && searchQuery && <div className="text-gray-500 text-center">No students found</div>}
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </div>

                                    {/* Right: TC Form */}
                                    <div className="md:col-span-2">
                                        {selectedStudent ? (
                                            <Card>
                                                <CardHeader>
                                                    <CardTitle>Issue Transfer Certificate: {selectedStudent.firstName}</CardTitle>
                                                </CardHeader>
                                                <CardContent>
                                                    <form onSubmit={handleSubmit(onSubmitTC)} className="space-y-4">
                                                        <input type="hidden" {...register('studentId')} />

                                                        <div className="grid grid-cols-2 gap-4">
                                                            <div>
                                                                <Label>TC Number</Label>
                                                                <Input {...register('tcNumber', { required: true })} readOnly />
                                                            </div>
                                                            <div>
                                                                <Label>Date of Issue</Label>
                                                                <Input type="date" {...register('dateOfIssue', { required: true })} />
                                                            </div>
                                                        </div>

                                                        <div className="grid grid-cols-2 gap-4">
                                                            <div>
                                                                <Label>Reason for Leaving</Label>
                                                                <Input {...register('reasonForLeaving', { required: true })} placeholder="e.g. Parent Transfer" />
                                                                {errors.reasonForLeaving && <span className="text-red-500 text-xs">Required</span>}
                                                            </div>
                                                            <div>
                                                                <Label>Conduct</Label>
                                                                <Input {...register('conduct')} placeholder="e.g. Good" defaultValue="Good" />
                                                            </div>
                                                        </div>

                                                        <div className="grid grid-cols-2 gap-4">
                                                            <div>
                                                                <Label>Last Class Studied</Label>
                                                                <Input {...register('lastClassStudied')} />
                                                            </div>
                                                        </div>

                                                        <div className="flex gap-6 py-2">
                                                            <div className="flex items-center gap-2">
                                                                <input type="checkbox" id="promoted" {...register('isPromoted')} className="w-4 h-4" />
                                                                <Label htmlFor="promoted">Promoted to Higher Class?</Label>
                                                            </div>
                                                            <div className="flex items-center gap-2">
                                                                <input type="checkbox" id="dues" {...register('duesCleared')} className="w-4 h-4" />
                                                                <Label htmlFor="dues">All Dues Cleared?</Label>
                                                            </div>
                                                        </div>

                                                        <div>
                                                            <Label>Remarks</Label>
                                                            <Input {...register('remarks')} />
                                                        </div>

                                                        <div className="flex justify-end gap-2 mt-4">
                                                            <Button type="button" variant="outline" onClick={() => setSelectedStudent(null)}>Cancel</Button>
                                                            <Button type="submit" className="bg-red-600 hover:bg-red-700 text-white">
                                                                <AlertCircle className="mr-2 h-4 w-4" /> Generate TC (Deactivate Student)
                                                            </Button>
                                                        </div>
                                                    </form>
                                                </CardContent>
                                            </Card>
                                        ) : (
                                            <div className="h-full flex items-center justify-center text-gray-400 border-2 border-dashed rounded-lg p-12">
                                                Select a student to proceed
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </TabsContent>

                            <TabsContent value="history">
                                <Card>
                                    <CardHeader>
                                        <CardTitle>TC Issued History</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>TC No</TableHead>
                                                    <TableHead>Student Name</TableHead>
                                                    <TableHead>Adm No</TableHead>
                                                    <TableHead>Date of Issue</TableHead>
                                                    <TableHead>Reason</TableHead>
                                                    <TableHead>Actions</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {tcHistory.map((tc) => (
                                                    <TableRow key={tc.id}>
                                                        <TableCell className="font-medium">{tc.tcNumber}</TableCell>
                                                        <TableCell>{tc.studentName}</TableCell>
                                                        <TableCell>{tc.admissionNo}</TableCell>
                                                        <TableCell>{new Date(tc.dateOfIssue).toLocaleDateString()}</TableCell>
                                                        <TableCell>{tc.reasonForLeaving}</TableCell>
                                                        <TableCell>
                                                            <Button variant="outline" size="sm" onClick={() => setSelectedTC(tc)}>
                                                                <Printer className="h-4 w-4 mr-1" /> View/Print
                                                            </Button>
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                                {tcHistory.length === 0 && (
                                                    <TableRow>
                                                        <TableCell colSpan={6} className="text-center py-4 text-gray-500">No records found</TableCell>
                                                    </TableRow>
                                                )}
                                            </TableBody>
                                        </Table>
                                    </CardContent>
                                </Card>
                            </TabsContent>
                        </Tabs>
                    </>
                )}
            </div>
        </Layout>
    );
}
