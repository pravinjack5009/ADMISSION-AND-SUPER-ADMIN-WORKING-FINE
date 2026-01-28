import React, { useState, useEffect } from 'react';
import { Search, ArrowRight } from 'lucide-react';
import { academicService } from '@/services/academicService';
import { studentService } from '@/services/studentService';
import { sectionAllotmentService } from '@/services/sectionAllotmentService';
import Swal from 'sweetalert2';

export default function SectionTransferTab() {
    const [years, setYears] = useState<any[]>([]);
    const [classes, setClasses] = useState<any[]>([]);
    const [sections, setSections] = useState<any[]>([]);

    const [selectedYear, setSelectedYear] = useState('');
    const [selectedClass, setSelectedClass] = useState('');
    const [selectedSection, setSelectedSection] = useState('');

    const [students, setStudents] = useState<any[]>([]);
    const [targetStudent, setTargetStudent] = useState<any>(null);
    const [newSectionId, setNewSectionId] = useState('');

    useEffect(() => {
        loadInitialData();
    }, []);

    const loadInitialData = async () => {
        const [yRes, cRes] = await Promise.all([
            academicService.getAcademicYears(),
            academicService.getClasses()
        ]);
        setYears(yRes.data);
        setClasses(cRes.data);
        const active = yRes.data.find((y: any) => y.isActive);
        if (active) setSelectedYear(active.id);
    };

    useEffect(() => {
        if (selectedClass) {
            const cls = classes.find((c: any) => c.id === Number(selectedClass));
            setSections(cls?.sections || []);
        }
    }, [selectedClass]);

    const handleSearch = async () => {
        if (!selectedYear || !selectedClass || !selectedSection) return;
        const res = await studentService.searchStudents({
            academicYearId: Number(selectedYear),
            classId: Number(selectedClass),
            sectionId: Number(selectedSection)
        });
        setStudents(res.data);
        setTargetStudent(null);
    };

    const handleTransfer = async () => {
        if (!targetStudent || !newSectionId) return;
        if (Number(newSectionId) === targetStudent.sectionId) {
            Swal.fire('Error', 'Target section is same as current section', 'error');
            return;
        }

        try {
            await sectionAllotmentService.changeSection({
                studentId: targetStudent.studentId,
                newSectionId: Number(newSectionId)
            });
            Swal.fire('Success', 'Section Changed Successfully', 'success');
            handleSearch(); // Refresh
            setTargetStudent(null);
            setNewSectionId('');
        } catch (error) {
            Swal.fire('Error', 'Update Failed', 'error');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex gap-4 items-end bg-muted/20 p-4 rounded-lg">
                {/* Search Inputs similar to other tabs */}
                <div className="w-48">
                    <label className="text-sm font-medium">Class</label>
                    <select value={selectedClass} onChange={e => setSelectedClass(e.target.value)} className="w-full p-2 rounded border bg-background">
                        <option value="">Select Class</option>
                        {classes.map((c: any) => <option key={c.id} value={c.id}>{c.className}</option>)}
                    </select>
                </div>
                <div className="w-48">
                    <label className="text-sm font-medium">Current Section</label>
                    <select value={selectedSection} onChange={e => setSelectedSection(e.target.value)} className="w-full p-2 rounded border bg-background">
                        <option value="">Select Section</option>
                        {sections.map((s: any) => <option key={s.id} value={s.id}>{s.sectionName}</option>)}
                    </select>
                </div>
                <button onClick={handleSearch} className="bg-primary text-primary-foreground px-4 py-2 rounded flex items-center gap-2">
                    <Search size={16} /> Search
                </button>
            </div>

            <div className="grid grid-cols-2 gap-8">
                {/* Left: Student List */}
                <div className="border rounded-lg p-4 bg-card h-[400px] overflow-y-auto">
                    <h3 className="font-semibold mb-4">Select Student to Move</h3>
                    {students.map((s: any) => (
                        <div
                            key={s.studentId}
                            onClick={() => setTargetStudent(s)}
                            className={`p-3 border-b cursor-pointer flex justify-between items-center transition-colors ${targetStudent?.studentId === s.studentId ? 'bg-primary/10 border-primary' : 'hover:bg-muted'}`}
                        >
                            <div>
                                <div className="font-medium">{s.firstName} {s.lastName}</div>
                                <div className="text-xs text-muted-foreground">{s.admissionNo}</div>
                            </div>
                            <ArrowRight size={16} className={`text-muted-foreground ${targetStudent?.studentId === s.studentId ? 'text-primary' : ''}`} />
                        </div>
                    ))}
                </div>

                {/* Right: Action Panel */}
                <div className="border rounded-lg p-6 bg-muted/10 flex flex-col justify-center items-center text-center">
                    {targetStudent ? (
                        <div className="space-y-6 w-full max-w-xs">
                            <div className="space-y-2">
                                <div className="text-sm text-muted-foreground">Selected Student</div>
                                <div className="text-xl font-bold">{targetStudent.firstName} {targetStudent.lastName}</div>
                                <div className="text-sm px-2 py-1 bg-white border rounded inline-block">
                                    Current: Class {classes.find(c => c.id === Number(selectedClass))?.className} - {sections.find(s => s.id === targetStudent.sectionId)?.sectionName}
                                </div>
                            </div>

                            <div className="w-full border-t border-border"></div>

                            <div className="space-y-2 text-left">
                                <label className="text-sm font-medium">Move to Section</label>
                                <select value={newSectionId} onChange={e => setNewSectionId(e.target.value)} className="w-full p-2 rounded border bg-background">
                                    <option value="">Select New Section</option>
                                    {sections.filter(s => s.id !== targetStudent.sectionId).map((s: any) => (
                                        <option key={s.id} value={s.id}>{s.sectionName}</option>
                                    ))}
                                </select>
                            </div>

                            <button onClick={handleTransfer} className="w-full bg-primary text-primary-foreground py-2 rounded font-medium hover:bg-primary/90">
                                Confirm Transfer
                            </button>
                        </div>
                    ) : (
                        <div className="text-muted-foreground">Select a student from the list to begin transfer.</div>
                    )}
                </div>
            </div>
        </div>
    );
}
