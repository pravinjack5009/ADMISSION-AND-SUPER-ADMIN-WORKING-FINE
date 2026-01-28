import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Link, Layers } from 'lucide-react';
import { dependentMastersService } from '@/services/dependentMastersService';
import { academicService } from '@/services/academicService';
import { mastersService } from '@/services/mastersService';
import Swal from 'sweetalert2';

export default function DependentMastersTab() {
    const [subTab, setSubTab] = useState<'class-category' | 'religion-caste'>('class-category');

    return (
        <div className="space-y-6">
            <div className="flex gap-4 border-b border-border pb-2">
                <button
                    onClick={() => setSubTab('class-category')}
                    className={`px-4 py-2 rounded-t-lg text-sm font-medium transition-colors ${subTab === 'class-category' ? 'bg-primary/10 text-primary border-b-2 border-primary' : 'text-muted-foreground hover:bg-muted'}`}
                >
                    Class Category Mapping
                </button>
                <button
                    onClick={() => setSubTab('religion-caste')}
                    className={`px-4 py-2 rounded-t-lg text-sm font-medium transition-colors ${subTab === 'religion-caste' ? 'bg-primary/10 text-primary border-b-2 border-primary' : 'text-muted-foreground hover:bg-muted'}`}
                >
                    Religion-Caste Mapping
                </button>
            </div>

            {subTab === 'class-category' ? <ClassCategoryManager /> : <ReligionCasteManager />}
        </div>
    );
}

function ClassCategoryManager() {
    const [mappings, setMappings] = useState<any[]>([]);
    const [years, setYears] = useState<any[]>([]);
    const [classes, setClasses] = useState<any[]>([]);
    const [sections, setSections] = useState<any[]>([]);
    const [categories, setCategories] = useState<any[]>([]);

    const [selectedYear, setSelectedYear] = useState('');
    const [loading, setLoading] = useState(false);

    // Form
    const [form, setForm] = useState({ categoryId: '', classId: '', sectionId: '' });

    useEffect(() => {
        loadInitialData();
    }, []);

    useEffect(() => {
        if (selectedYear) fetchMappings();
    }, [selectedYear]);

    const loadInitialData = async () => {
        const [yRes, cRes, catRes] = await Promise.all([
            academicService.getAcademicYears(),
            academicService.getClasses(),
            mastersService.getCategories()
        ]);
        setYears(yRes.data);
        setClasses(cRes.data);

        // Extract sections from classes since there is no flat getSections API
        const allSections = cRes.data.flatMap((c: any) => c.sections || []);
        setSections(allSections);

        setCategories(catRes.data);

        const activeYear = yRes.data.find((y: any) => y.isActive);
        if (activeYear) setSelectedYear(activeYear.id);
    };

    const fetchMappings = async () => {
        if (!selectedYear) return;
        setLoading(true);
        try {
            const res = await dependentMastersService.getClassCategoryMappings(Number(selectedYear));
            setMappings(res.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleAdd = async () => {
        if (!selectedYear || !form.categoryId || !form.classId || !form.sectionId) {
            Swal.fire('Error', 'Please select all fields', 'error');
            return;
        }

        try {
            await dependentMastersService.addClassCategoryMapping({
                schoolId: '00000000-0000-0000-0000-000000000000', // Handled by backend usually, but structure requires it
                academicYearId: Number(selectedYear),
                categoryId: Number(form.categoryId),
                classId: Number(form.classId),
                sectionId: form.sectionId ? Number(form.sectionId) : null
            });
            fetchMappings();
            Swal.fire('Success', 'Mapping Added', 'success');
        } catch (error: any) {
            const msg = error.response?.data || 'Failed to add mapping';
            Swal.fire('Error', String(msg), 'error');
        }
    };

    const handleDelete = async (id: number) => {
        if (!await confirmDelete()) return;
        try {
            await dependentMastersService.deleteClassCategoryMapping(id);
            fetchMappings();
            Swal.fire('Deleted!', 'Mapping removed.', 'success');
        } catch (error) {
            Swal.fire('Error', 'Failed to delete', 'error');
        }
    };

    const confirmDelete = async () => {
        const res = await Swal.fire({
            title: 'Are you sure?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33'
        });
        return res.isConfirmed;
    };

    // Filter Sections based on selected Class
    const filteredSections = sections.filter((s: any) => s.classId === Number(form.classId));

    return (
        <div className="space-y-4">
            <div className="flex gap-4 items-end bg-muted/20 p-4 rounded-lg">
                <div className="w-1/4">
                    <label className="text-sm font-medium">Academic Year</label>
                    <select value={selectedYear} onChange={e => setSelectedYear(e.target.value)} className="w-full p-2 rounded border bg-background">
                        <option value="">Select Year</option>
                        {years.map((y: any) => <option key={y.id} value={y.id}>{y.yearName}</option>)}
                    </select>
                </div>
            </div>

            <div className="grid grid-cols-4 gap-4 items-end bg-card p-4 rounded-lg border">
                <div>
                    <label className="text-sm font-medium">Category</label>
                    <select value={form.categoryId} onChange={e => setForm({ ...form, categoryId: e.target.value })} className="w-full p-2 rounded border bg-background">
                        <option value="">Select Category</option>
                        {categories.map((c: any) => <option key={c.id} value={c.id}>{c.categoryName}</option>)}
                    </select>
                </div>
                <div>
                    <label className="text-sm font-medium">Class</label>
                    <select value={form.classId} onChange={e => setForm({ ...form, classId: e.target.value })} className="w-full p-2 rounded border bg-background">
                        <option value="">Select Class</option>
                        {classes.map((c: any) => <option key={c.id} value={c.id}>{c.className}</option>)}
                    </select>
                </div>
                <div>
                    <label className="text-sm font-medium">Section</label>
                    <select value={form.sectionId} onChange={e => setForm({ ...form, sectionId: e.target.value })} className="w-full p-2 rounded border bg-background">
                        <option value="">Select Section</option>
                        {filteredSections.map((s: any) => <option key={s.id} value={s.id}>{s.sectionName}</option>)}
                    </select>
                </div>
                <button onClick={handleAdd} className="bg-primary text-primary-foreground px-4 py-2 rounded flex items-center justify-center gap-2">
                    <Plus size={16} /> Add Mapping
                </button>
            </div>

            <div className="border rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                    <thead className="bg-muted text-left">
                        <tr>
                            <th className="p-3">Category</th>
                            <th className="p-3">Class</th>
                            <th className="p-3">Section</th>
                            <th className="p-3 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {mappings.map((m: any) => (
                            <tr key={m.id} className="border-t hover:bg-muted/50">
                                <td className="p-3">{m.category?.categoryName}</td>
                                <td className="p-3">{m.class?.className}</td>
                                <td className="p-3">{m.section?.sectionName}</td>
                                <td className="p-3 text-right">
                                    <button onClick={() => handleDelete(m.id)} className="text-red-500 hover:bg-red-50 p-1.5 rounded">
                                        <Trash2 size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {mappings.length === 0 && <div className="p-4 text-center text-muted-foreground">No mappings found.</div>}
            </div>
        </div>
    );
}

function ReligionCasteManager() {
    const [mappings, setMappings] = useState<any[]>([]);
    const [religions, setReligions] = useState<any[]>([]);
    const [casteCategories, setCasteCategories] = useState<any[]>([]);

    const [form, setForm] = useState({ religionId: '', casteCategoryId: '' });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        const [rRes, ccRes, mapRes] = await Promise.all([
            mastersService.getReligions(),
            mastersService.getCasteCategories(),
            dependentMastersService.getReligionCasteMappings()
        ]);
        setReligions(rRes.data);
        setCasteCategories(ccRes.data);
        setMappings(mapRes.data);
    };

    const handleAdd = async () => {
        if (!form.religionId || !form.casteCategoryId) {
            Swal.fire('Error', 'Please select both fields', 'error');
            return;
        }
        try {
            await dependentMastersService.addReligionCasteMapping({
                schoolId: '00000000-0000-0000-0000-000000000000',
                religionId: Number(form.religionId),
                casteCategoryId: Number(form.casteCategoryId)
            });
            loadData(); // Reload mappings
            Swal.fire('Success', 'Mapping Added', 'success');
        } catch (error: any) {
            const msg = error.response?.data || 'Failed to add mapping';
            Swal.fire('Error', String(msg), 'error');
        }
    };

    const handleDelete = async (id: number) => {
        const res = await Swal.fire({
            title: 'Are you sure?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33'
        });
        if (!res.isConfirmed) return;

        try {
            await dependentMastersService.deleteReligionCasteMapping(id);
            loadData(); // Reload mappings
            Swal.fire('Deleted!', 'Mapping removed.', 'success');
        } catch (error) {
            Swal.fire('Error', 'Failed to delete', 'error');
        }
    };

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4 items-end bg-card p-4 rounded-lg border">
                <div>
                    <label className="text-sm font-medium">Religion</label>
                    <select value={form.religionId} onChange={e => setForm({ ...form, religionId: e.target.value })} className="w-full p-2 rounded border bg-background">
                        <option value="">Select Religion</option>
                        {religions.map((r: any) => <option key={r.id} value={r.id}>{r.religionName}</option>)}
                    </select>
                </div>
                <div>
                    <label className="text-sm font-medium">Caste Category</label>
                    <select value={form.casteCategoryId} onChange={e => setForm({ ...form, casteCategoryId: e.target.value })} className="w-full p-2 rounded border bg-background">
                        <option value="">Select Caste Category</option>
                        {casteCategories.map((c: any) => <option key={c.id} value={c.id}>{c.categoryName}</option>)}
                    </select>
                </div>
                <button onClick={handleAdd} className="bg-primary text-primary-foreground px-4 py-2 rounded flex items-center justify-center gap-2">
                    <Plus size={16} /> Add Mapping
                </button>
            </div>

            <div className="border rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                    <thead className="bg-muted text-left">
                        <tr>
                            <th className="p-3">Religion</th>
                            <th className="p-3">Caste Category</th>
                            <th className="p-3 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {mappings.map((m: any) => (
                            <tr key={m.id} className="border-t hover:bg-muted/50">
                                <td className="p-3">{m.religion?.religionName}</td>
                                <td className="p-3">{m.casteCategory?.categoryName}</td>
                                <td className="p-3 text-right">
                                    <button onClick={() => handleDelete(m.id)} className="text-red-500 hover:bg-red-50 p-1.5 rounded">
                                        <Trash2 size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {mappings.length === 0 && <div className="p-4 text-center text-muted-foreground">No mappings found.</div>}
            </div>
        </div>
    );
}
