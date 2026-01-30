import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { academicService } from "@/services/academicService";

interface FilterProps {
    onFilter: (filters: any) => void;
    showDateRange?: boolean;
    showStudentSearch?: boolean;
    showMonthYear?: boolean;
    title?: string;
}

export const ReportFilter: React.FC<FilterProps> = ({
    onFilter,
    showDateRange = false,
    showStudentSearch = false,
    showMonthYear = false,
    title = "Report Filters"
}) => {
    const [filters, setFilters] = useState({
        academicYearId: '',
        classId: '',
        sectionId: '',
        studentId: '', // Would be an autocomplete in real app
        fromDate: '',
        toDate: '',
        month: '',
        year: new Date().getFullYear().toString()
    });

    const [academicYears, setAcademicYears] = useState<any[]>([]);
    const [classes, setClasses] = useState<any[]>([]);
    const [sections, setSections] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        loadMasters();
    }, []);

    const loadMasters = async () => {
        try {
            setLoading(true);
            const [yearsRes, classesRes] = await Promise.all([
                academicService.getAcademicYears(),
                academicService.getClasses()
            ]);
            setAcademicYears(yearsRes.data);
            setClasses(classesRes.data);

            // Set default academic year if active
            const activeYear = yearsRes.data.find((y: any) => y.isActive);
            if (activeYear) {
                setFilters(prev => ({ ...prev, academicYearId: activeYear.id.toString() }));
            }
        } catch (error) {
            console.error("Failed to load masters", error);
        } finally {
            setLoading(false);
        }
    };

    const handleClassChange = (classId: string) => {
        const selectedClass = classes.find(c => c.id.toString() === classId);
        if (selectedClass) {
            setSections(selectedClass.sections || []);
        } else {
            setSections([]);
        }
        setFilters(prev => ({ ...prev, classId, sectionId: '' }));
    };

    const handleChange = (key: string, value: any) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    const handleApply = () => {
        // Convert empty strings to null/undefined
        const cleanFilters: any = {};
        Object.keys(filters).forEach(key => {
            if (filters[key as keyof typeof filters]) {
                cleanFilters[key] = filters[key as keyof typeof filters];
            }
        });
        onFilter(cleanFilters);
    };

    return (
        <Card className="mb-6">
            <CardHeader className="pb-3">
                <CardTitle className="text-lg font-medium">{title}</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">

                    <div className="space-y-2">
                        <Label>Academic Year</Label>
                        <Select onValueChange={(v) => handleChange('academicYearId', v)}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select Year" />
                            </SelectTrigger>
                            <SelectContent>
                                {academicYears.map((y: any) => (
                                    <SelectItem key={y.id} value={y.id.toString()}>{y.yearName}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>Class</Label>
                        <Select onValueChange={handleClassChange} value={filters.classId}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select Class" />
                            </SelectTrigger>
                            <SelectContent>
                                {classes.map((c: any) => (
                                    <SelectItem key={c.id} value={c.id.toString()}>{c.className}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>Section</Label>
                        <Select onValueChange={(v) => handleChange('sectionId', v)} value={filters.sectionId} disabled={!filters.classId}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select Section" />
                            </SelectTrigger>
                            <SelectContent>
                                {sections.map((s: any) => (
                                    <SelectItem key={s.id} value={s.id.toString()}>{s.sectionName}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {showDateRange && (
                        <>
                            <div className="space-y-2">
                                <Label>From Date</Label>
                                <Input type="date" onChange={(e) => handleChange('fromDate', e.target.value)} />
                            </div>
                            <div className="space-y-2">
                                <Label>To Date</Label>
                                <Input type="date" onChange={(e) => handleChange('toDate', e.target.value)} />
                            </div>
                        </>
                    )}

                    {showMonthYear && (
                        <>
                            <div className="space-y-2">
                                <Label>Month</Label>
                                <Select onValueChange={(v) => handleChange('month', v)}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select Month" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {Array.from({ length: 12 }, (_, i) => (
                                            <SelectItem key={i + 1} value={(i + 1).toString()}>
                                                {new Date(0, i).toLocaleString('default', { month: 'long' })}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </>
                    )}

                    {showStudentSearch && (
                        <div className="space-y-2">
                            <Label>Student Search</Label>
                            <Input placeholder="Enter Name or Admission No" onChange={(e) => handleChange('studentId', e.target.value)} />
                        </div>
                    )}

                    <Button onClick={handleApply} className="w-full md:w-auto">
                        View Report
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
};
