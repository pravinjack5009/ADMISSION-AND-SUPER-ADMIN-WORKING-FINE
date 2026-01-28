import React, { useState, useEffect } from 'react';
import { Search, Save, Trash2, UserCheck } from 'lucide-react';
import { academicService } from '@/services/academicService';
import { staffService } from '@/services/staffService';
import { teacherMappingService } from '@/services/teacherMappingService';
import Swal from 'sweetalert2';

export default function ClassTeacherMappingTab() {
    const [years, setYears] = useState<any[]>([]);
    const [classes, setClasses] = useState<any[]>([]);
    const [staffList, setStaffList] = useState<any[]>([]);
    
    const [selectedYear, setSelectedYear] = useState('');
    const [selectedClass, setSelectedClass] = useState('');
    
    // Mappings for the selected Class (all sections)
    const [mappings, setMappings] = useState<any[]>([]);
    const [sections, setSections] = useState<any[]>([]);

    useEffect(() => {
        loadInitialData();
    }, []);

    const loadInitialData = async () => {
        const [yRes, cRes, sRes] = await Promise.all([
            academicService.getAcademicYears(),
            academicService.getClasses(),
            staffService.getAllStaff()
        ]);
        setYears(yRes.data);
        setClasses(cRes.data);
        setStaffList(sRes.data);
        
        const active = yRes.data.find((y: any) => y.isActive);
        if (active) setSelectedYear(active.id);
    };

    useEffect(() => {
        if (selectedClass) {
            const cls = classes.find((c: any) => c.id === Number(selectedClass));
            setSections(cls?.sections || []);
            loadMappings(Number(selectedYear), Number(selectedClass));
        } else {
            setSections([]);
            setMappings([]);
        }
    }, [selectedClass, selectedYear]);

    const loadMappings = async (yearId: number, classId: number) => {
        if (!yearId || !classId) return;
        try {
            const res = await teacherMappingService.getClassTeachers(yearId, classId);
            setMappings(res.data);
        } catch (error) {
            console.error(error);
        }
    };

    const handleAssign = async (sectionId: number, staffId: string) => {
        if (!staffId) return;
        try {
            await teacherMappingService.assignClassTeacher({
                academicYearId: Number(selectedYear),
                classId: Number(selectedClass),
                sectionId: sectionId,
                staffId: Number(staffId)
            });
            // Update local state or reload
            loadMappings(Number(selectedYear), Number(selectedClass));
            Swal.fire({
                toast: true,
                position: 'top-end',
                icon: 'success',
                title: 'Class Teacher Assigned',
                showConfirmButton: false,
                timer: 1500
            });
        } catch (error) {
            Swal.fire('Error', 'Failed to assign', 'error');
        }
    };

    const getAssignedStaffId = (sectionId: number) => {
        const mapping = mappings.find(m => m.sectionId === sectionId);
        return mapping ? mapping.staffId : '';
    };

    return (
        <div className="space-y-6">
            <div className="flex gap-4 items-end bg-muted/20 p-4 rounded-lg">
                <div className="w-1/3">
                    <label className="text-sm font-medium">Academic Year</label>
                    <select value={selectedYear} onChange={e => setSelectedYear(e.target.value)} className="w-full p-2 rounded border bg-background">
                        {years.map((y: any) => <option key={y.id} value={y.id}>{y.yearName}</option>)}
                    </select>
                </div>
                <div className="w-1/3">
                    <label className="text-sm font-medium">Class</label>
                    <select value={selectedClass} onChange={e => setSelectedClass(e.target.value)} className="w-full p-2 rounded border bg-background">
                        <option value="">Select Class to Configure</option>
                        {classes.map((c: any) => <option key={c.id} value={c.id}>{c.className}</option>)}
                    </select>
                </div>
            </div>

            {selectedClass && (
                <div className="border rounded-lg overflow-hidden">
                    <table className="w-full">
                        <thead className="bg-muted text-left">
                            <tr>
                                <th className="p-4 font-medium">Section</th>
                                <th className="p-4 font-medium">Class Teacher</th>
                                <th className="p-4 font-medium">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sections.map((sec: any) => {
                                const currentStaffId = getAssignedStaffId(sec.id);
                                return (
                                    <tr key={sec.id} className="border-t">
                                        <td className="p-4 font-semibold text-lg">{sec.sectionName}</td>
                                        <td className="p-4">
                                            <select 
                                                value={currentStaffId}
                                                onChange={(e) => handleAssign(sec.id, e.target.value)}
                                                className="w-full max-w-sm p-2 border rounded bg-background focus:ring-2 ring-primary"
                                            >
                                                <option value="">-- Select Class Teacher --</option>
                                                {staffList.map((s: any) => (
                                                    <option key={s.id} value={s.id}>{s.staffName} ({s.staffCode})</option>
                                                ))}
                                            </select>
                                        </td>
                                        <td className="p-4">
                                            {currentStaffId ? (
                                                <span className="flex items-center gap-2 text-green-600 text-sm font-medium bg-green-50 px-3 py-1 rounded-full w-fit">
                                                    <UserCheck size={16} /> Assigned
                                                </span>
                                            ) : (
                                                <span className="text-muted-foreground text-sm italic">Pending</span>
                                            )}
                                        </td>
                                    </tr>
                                )
                            })}
                            {sections.length === 0 && (
                                <tr><td colSpan={3} className="p-8 text-center text-muted-foreground">No sections found for this class.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
