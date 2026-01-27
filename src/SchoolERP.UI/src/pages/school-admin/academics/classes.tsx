import { useState, useEffect } from 'react';
import Layout from '@/components/layout/Layout';
import ModuleGuard from '@/components/auth/ModuleGuard';
import api from '@/lib/axios';
import { BookOpen, Plus, ChevronDown, ChevronRight, Users, Trash2 } from 'lucide-react';
import Swal from 'sweetalert2';
import { useForm } from 'react-hook-form';

interface ClassMaster {
    classId: string;
    className: string;
    displayOrder: number;
    isActive: boolean;
}

interface SectionMaster {
    sectionId: string;
    sectionName: string;
    maxStrength: number;
    isActive: boolean;
}

export default function ClassesAndSections() {
    const [classes, setClasses] = useState<ClassMaster[]>([]);
    const [sectionsMap, setSectionsMap] = useState<Record<string, SectionMaster[]>>({});
    const [expandedClasses, setExpandedClasses] = useState<Record<string, boolean>>({});
    const [loading, setLoading] = useState(true);

    // Modals
    const [isClassModalOpen, setIsClassModalOpen] = useState(false);
    const [isSectionModalOpen, setIsSectionModalOpen] = useState(false);
    const [selectedClassId, setSelectedClassId] = useState<string | null>(null);

    const { register: regClass, handleSubmit: subClass, reset: resetClass } = useForm();
    const { register: regSec, handleSubmit: subSec, reset: resetSec } = useForm();

    useEffect(() => {
        fetchClasses();
    }, []);

    const fetchClasses = async () => {
        try {
            const res = await api.get('/Academic/classes?activeOnly=false');
            setClasses(res.data);
        } catch (error) {
            console.error("Failed to fetch classes", error);
        } finally {
            setLoading(false);
        }
    };

    const toggleClass = async (classId: string) => {
        setExpandedClasses(prev => ({ ...prev, [classId]: !prev[classId] }));
        if (!sectionsMap[classId]) {
            try {
                const res = await api.get(`/Academic/sections/${classId}?activeOnly=false`);
                setSectionsMap(prev => ({ ...prev, [classId]: res.data }));
            } catch (error) {
                console.error("Failed to fetch sections", error);
            }
        }
    };

    const handleCreateClass = async (data: any) => {
        try {
            await api.post('/Academic/class', { ...data, isActive: true });
            Swal.fire("Success", "Class Created", "success");
            setIsClassModalOpen(false);
            resetClass();
            fetchClasses();
        } catch (error: any) {
            Swal.fire("Error", "Failed to create class", "error");
        }
    };

    const handleCreateSection = async (data: any) => {
        if (!selectedClassId) return;
        try {
            await api.post('/Academic/section', { ...data, classId: selectedClassId, isActive: true });
            Swal.fire("Success", "Section Created", "success");
            setIsSectionModalOpen(false);
            resetSec();
            // Refresh sections for this class
            const res = await api.get(`/Academic/sections/${selectedClassId}?activeOnly=false`);
            setSectionsMap(prev => ({ ...prev, [selectedClassId]: res.data }));
        } catch (error: any) {
            Swal.fire("Error", "Failed to create section", "error");
        }
    };

    const openSectionModal = (classId: string, e: React.MouseEvent) => {
        e.stopPropagation();
        setSelectedClassId(classId);
        setIsSectionModalOpen(true);
    };

    return (
        <ModuleGuard moduleName="Admissions">
            <Layout>
                <div className="max-w-4xl mx-auto space-y-6">
                    <div className="flex justify-between items-center">
                        <div>
                            <h1 className="text-2xl font-bold text-foreground">Classes & Sections</h1>
                            <p className="text-muted-foreground">Manage hierarchy of classes and their sections.</p>
                        </div>
                        <button
                            onClick={() => setIsClassModalOpen(true)}
                            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                        >
                            <Plus size={18} /> Add Class
                        </button>
                    </div>

                    <div className="space-y-4">
                        {loading ? <div className="text-center">Loading...</div> : classes.map(cls => (
                            <div key={cls.classId} className="bg-card border border-border rounded-xl overflow-hidden shadow-sm">
                                <div
                                    onClick={() => toggleClass(cls.classId)}
                                    className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/50 transition-colors"
                                >
                                    <div className="flex items-center gap-3">
                                        {expandedClasses[cls.classId] ? <ChevronDown size={20} className="text-muted-foreground" /> : <ChevronRight size={20} className="text-muted-foreground" />}
                                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                                            {cls.className}
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-foreground">Class {cls.className}</h3>
                                            <p className="text-xs text-muted-foreground">{sectionsMap[cls.classId]?.length || 0} Sections</p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={(e) => openSectionModal(cls.classId, e)}
                                        className="px-3 py-1.5 text-xs bg-muted hover:bg-primary hover:text-white rounded-lg transition-colors flex items-center gap-1"
                                    >
                                        <Plus size={14} /> Add Section
                                    </button>
                                </div>

                                {expandedClasses[cls.classId] && (
                                    <div className="border-t border-border bg-muted/20 p-4">
                                        {sectionsMap[cls.classId]?.length > 0 ? (
                                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                                {sectionsMap[cls.classId].map(sec => (
                                                    <div key={sec.sectionId} className="bg-background border border-border p-3 rounded-lg flex items-center justify-between">
                                                        <div className="flex items-center gap-2">
                                                            <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 flex items-center justify-center text-sm font-bold">
                                                                {sec.sectionName}
                                                            </div>
                                                            <div>
                                                                <p className="text-sm font-medium text-foreground">Section {sec.sectionName}</p>
                                                                <p className="text-xs text-muted-foreground">Max: {sec.maxStrength}</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="text-sm text-muted-foreground text-center py-2">No sections defined yet.</p>
                                        )}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Add Class Modal */}
                {isClassModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                        <div className="bg-card w-full max-w-sm rounded-2xl shadow-xl border border-border p-6">
                            <h2 className="text-lg font-bold text-foreground mb-4">Add New Class</h2>
                            <form onSubmit={subClass(handleCreateClass)} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-foreground mb-1">Class Name (e.g. I, X)</label>
                                    <input {...regClass('className', { required: true })} className="w-full bg-input border border-border rounded-lg px-4 py-2 text-foreground" placeholder="I" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-foreground mb-1">Display Order (e.g. 10)</label>
                                    <input type="number" {...regClass('displayOrder', { required: true })} className="w-full bg-input border border-border rounded-lg px-4 py-2 text-foreground" placeholder="10" />
                                </div>
                                <div className="flex justify-end gap-3 mt-6">
                                    <button type="button" onClick={() => setIsClassModalOpen(false)} className="px-4 py-2 text-muted-foreground hover:bg-muted rounded-lg">Cancel</button>
                                    <button type="submit" className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90">Create</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Add Section Modal */}
                {isSectionModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                        <div className="bg-card w-full max-w-sm rounded-2xl shadow-xl border border-border p-6">
                            <h2 className="text-lg font-bold text-foreground mb-4">Add Section</h2>
                            <form onSubmit={subSec(handleCreateSection)} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-foreground mb-1">Section Name (e.g. A, B)</label>
                                    <input {...regSec('sectionName', { required: true })} className="w-full bg-input border border-border rounded-lg px-4 py-2 text-foreground" placeholder="A" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-foreground mb-1">Max Strength</label>
                                    <input type="number" {...regSec('maxStrength', { required: true, value: 40 })} className="w-full bg-input border border-border rounded-lg px-4 py-2 text-foreground" defaultValue={40} />
                                </div>
                                <div className="flex justify-end gap-3 mt-6">
                                    <button type="button" onClick={() => setIsSectionModalOpen(false)} className="px-4 py-2 text-muted-foreground hover:bg-muted rounded-lg">Cancel</button>
                                    <button type="submit" className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90">Create</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </Layout>
        </ModuleGuard>
    );
}
