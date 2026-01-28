import React, { useState, useEffect } from 'react';
import { Save, Search } from 'lucide-react';
import { academicService } from '@/services/academicService';
import { dependentMastersService } from '@/services/dependentMastersService';
import Swal from 'sweetalert2';

const MONTHS = [
    { num: 1, name: 'January' }, { num: 2, name: 'February' }, { num: 3, name: 'March' },
    { num: 4, name: 'April' }, { num: 5, name: 'May' }, { num: 6, name: 'June' },
    { num: 7, name: 'July' }, { num: 8, name: 'August' }, { num: 9, name: 'September' },
    { num: 10, name: 'October' }, { num: 11, name: 'November' }, { num: 12, name: 'December' }
];

export default function ClassWorkingDaysTab() {
    const [years, setYears] = useState<any[]>([]);
    const [classes, setClasses] = useState<any[]>([]);
    const [sections, setSections] = useState<any[]>([]);

    const [selectedYear, setSelectedYear] = useState('');
    const [selectedClass, setSelectedClass] = useState('');
    const [selectedSection, setSelectedSection] = useState('');

    // Data: { [monthNum]: workingDays }
    const [workingDaysData, setWorkingDaysData] = useState<{ [key: number]: number }>({});
    const [loading, setLoading] = useState(false);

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
        
        // Extract sections
        const allSections = cRes.data.flatMap((c: any) => c.sections || []);
        setSections(allSections);
        
        const activeYear = yRes.data.find((y: any) => y.isActive);
        if (activeYear) setSelectedYear(activeYear.id);
    };

    const handleSearch = async () => {
        if (!selectedYear || !selectedClass || !selectedSection) {
            Swal.fire('Warning', 'Please select Year, Class and Section', 'warning');
            return;
        }
        setLoading(true);
        try {
            const res = await dependentMastersService.getClassWorkingDays(Number(selectedYear), Number(selectedClass), Number(selectedSection));
            const existingData: { [key: number]: number } = {};

            // Map existing DB records to local state
            res.data.forEach((item: any) => {
                existingData[item.month] = item.workingDays;
            });

            // If empty, init with 0
            if (Object.keys(existingData).length === 0) {
                MONTHS.forEach(m => existingData[m.num] = 0);
            } else {
                // Ensure all months are present
                MONTHS.forEach(m => {
                    if (existingData[m.num] === undefined) existingData[m.num] = 0;
                });
            }

            setWorkingDaysData(existingData);
        } catch (error) {
            console.error(error);
            Swal.fire('Error', 'Failed to fetch working days', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async (month: number) => {
        try {
            await dependentMastersService.saveClassWorkingDays({
                schoolId: '00000000-0000-0000-0000-000000000000',
                academicYearId: Number(selectedYear),
                classId: Number(selectedClass),
                sectionId: Number(selectedSection),
                month: month,
                year: new Date().getFullYear(), // Simplification: ideally year comes from academic year logic
                workingDays: Number(workingDaysData[month])
            });
            // Show toast or silent success?
            // Swal.fire('Saved', `Month ${month} updated`, 'success');
        } catch (error) {
            console.error(error);
        }
    };

    const handleSaveAll = async () => {
        setLoading(true);
        try {
            const payload = MONTHS.map(m => ({
                schoolId: '00000000-0000-0000-0000-000000000000',
                academicYearId: Number(selectedYear),
                classId: Number(selectedClass),
                sectionId: Number(selectedSection),
                month: m.num,
                year: new Date().getFullYear(), // TODO: derive from AcademicYear dates
                workingDays: Number(workingDaysData[m.num] || 0)
            }));
            
            await dependentMastersService.saveClassWorkingDaysBulk(payload);
            Swal.fire('Success', 'All working days saved successfully!', 'success');
        } catch (error) {
            console.error(error);
            Swal.fire('Error', 'Failed to save dates', 'error');
        } finally {
            setLoading(false);
        }
    };

    // Filter Sections based on selected Class
    const filteredSections = sections.filter((s: any) => s.classId === Number(selectedClass));


    return (
        <div className="space-y-6">
            <div className="flex gap-4 items-end bg-muted/20 p-4 rounded-lg">
                <div>
                    <label className="text-sm font-medium">Academic Year</label>
                    <select value={selectedYear} onChange={e => setSelectedYear(e.target.value)} className="w-full p-2 rounded border bg-background">
                        <option value="">Select Year</option>
                        {years.map((y: any) => <option key={y.id} value={y.id}>{y.yearName}</option>)}
                    </select>
                </div>
                <div>
                    <label className="text-sm font-medium">Class</label>
                    <select value={selectedClass} onChange={e => setSelectedClass(e.target.value)} className="w-full p-2 rounded border bg-background">
                        <option value="">Select Class</option>
                        {classes.map((c: any) => <option key={c.id} value={c.id}>{c.className}</option>)}
                    </select>
                </div>
                <div>
                    <label className="text-sm font-medium">Section</label>
                    <select value={selectedSection} onChange={e => setSelectedSection(e.target.value)} className="w-full p-2 rounded border bg-background">
                        <option value="">Select Section</option>
                        {filteredSections.map((s: any) => <option key={s.id} value={s.id}>{s.sectionName}</option>)}
                    </select>
                </div>
                <button onClick={handleSearch} className="bg-primary text-primary-foreground px-4 py-2 rounded flex items-center gap-2">
                    <Search size={16} /> Load Data
                </button>
            </div>

            {Object.keys(workingDaysData).length > 0 && (
                <div className="bg-card border rounded-lg p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-semibold">Monthly Working Days</h3>
                        <button onClick={handleSaveAll} className="bg-green-600 text-white px-4 py-2 rounded flex items-center gap-2 hover:bg-green-700">
                            <Save size={16} /> Save All Changes
                        </button>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {MONTHS.map(month => (
                            <div key={month.num} className="bg-muted/10 p-4 rounded-lg border flex flex-col gap-2">
                                <label className="font-medium text-foreground">{month.name}</label>
                                <input
                                    type="number"
                                    min="0" max="31"
                                    className="p-2 border rounded text-center text-lg font-mono focus:ring-2 focus:ring-primary outline-none"
                                    value={workingDaysData[month.num]}
                                    onChange={(e) => setWorkingDaysData({ ...workingDaysData, [month.num]: Number(e.target.value) })}
                                />
                                <div className="text-xs text-muted-foreground text-center">Working Days</div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
