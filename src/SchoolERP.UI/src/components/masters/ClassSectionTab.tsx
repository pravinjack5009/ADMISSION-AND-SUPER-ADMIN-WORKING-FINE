
import React, { useState, useEffect } from 'react';
import { Plus, Trash2, ChevronDown, ChevronRight, Pencil, Layers } from 'lucide-react';
import { academicService } from '@/services/academicService';
import Modal from '@/components/common/Modal';
import Swal from 'sweetalert2';

export default function ClassSectionTab() {
    const [classes, setClasses] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    // Class Modal State
    const [isClassModalOpen, setIsClassModalOpen] = useState(false);
    const [classForm, setClassForm] = useState({ className: '', order: 0 });
    const [editingClass, setEditingClass] = useState<any>(null);

    // Section Modal State
    const [isSectionModalOpen, setIsSectionModalOpen] = useState(false);
    const [sectionForm, setSectionForm] = useState({ sectionName: '', maxStrength: 40 });
    const [activeClassId, setActiveClassId] = useState<number | null>(null);

    // Expanded State
    const [expandedClasses, setExpandedClasses] = useState<Record<number, boolean>>({});

    useEffect(() => {
        fetchClasses();
    }, []);

    const fetchClasses = async () => {
        setLoading(true);
        try {
            const res = await academicService.getClasses();
            setClasses(res.data);
        } catch (error) {
            console.error("Failed to fetch classes", error);
        } finally {
            setLoading(false);
        }
    };

    const toggleExpand = (id: number) => {
        setExpandedClasses(prev => ({ ...prev, [id]: !prev[id] }));
    };

    // Class Handlers
    const handleAddClass = () => {
        setEditingClass(null);
        setClassForm({ className: '', order: classes.length + 1 });
        setIsClassModalOpen(true);
    };

    const handleEditClass = (cls: any) => {
        setEditingClass(cls);
        setClassForm({ className: cls.className, order: cls.order });
        setIsClassModalOpen(true);
    };

    const handleDeleteClass = async (id: number) => {
        const result = await Swal.fire({
            title: 'Are you sure?',
            text: "Delete this class? This will also disable all sections in it.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Yes, delete it!'
        });

        if (result.isConfirmed) {
            try {
                await academicService.deleteClass(id);
                fetchClasses();
                Swal.fire('Deleted!', 'Class has been deleted.', 'success');
            } catch (error) {
                console.error("Failed to delete class", error);
                Swal.fire('Error!', 'Failed to delete class.', 'error');
            }
        }
    };

    const submitClass = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingClass) {
                await academicService.updateClass(editingClass.id, classForm);
                Swal.fire('Success', 'Class updated successfully', 'success');
            } else {
                await academicService.createClass(classForm);
                Swal.fire('Success', 'Class created successfully', 'success');
            }
            setIsClassModalOpen(false);
            fetchClasses();
        } catch (error) {
            console.error("Failed to save class", error);
            Swal.fire('Error', 'Failed to save class', 'error');
        }
    };

    // Section Handlers
    const handleAddSection = (classId: number) => {
        setActiveClassId(classId);
        setSectionForm({ sectionName: '', maxStrength: 40 });
        setIsSectionModalOpen(true);
    };

    const handleDeleteSection = async (id: number) => {
        const result = await Swal.fire({
            title: 'Are you sure?',
            text: "Delete this section?",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Yes, delete it!'
        });

        if (result.isConfirmed) {
            try {
                await academicService.deleteSection(id);
                fetchClasses(); // Refresh to update sections list
                Swal.fire('Deleted!', 'Section has been deleted.', 'success');
            } catch (error) {
                console.error("Failed to delete section", error);
                Swal.fire('Error!', 'Failed to delete section.', 'error');
            }
        }
    };

    const submitSection = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!activeClassId) return;
        try {
            await academicService.addSection(activeClassId, { ...sectionForm, isActive: true });
            setIsSectionModalOpen(false);
            fetchClasses();
            Swal.fire('Success', 'Section added successfully', 'success');
        } catch (error) {
            console.error("Failed to add section", error);
            Swal.fire('Error', 'Failed to add section', 'error');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-foreground">Classes & Sections</h3>
                <button
                    onClick={handleAddClass}
                    className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
                >
                    <Plus size={18} />
                    Add New Class
                </button>
            </div>

            {loading ? (
                <div className="text-center py-10 text-muted-foreground">Loading...</div>
            ) : (
                <div className="space-y-3">
                    {classes.length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground bg-card border border-border rounded-xl">No classes found. Add one to get started.</div>
                    ) : (
                        classes.map(cls => (
                            <div key={cls.id} className="bg-card border border-border rounded-xl overflow-hidden shadow-sm">
                                <div className="flex items-center justify-between p-4 hover:bg-muted/30 transition-colors">
                                    <div
                                        className="flex items-center gap-3 cursor-pointer select-none"
                                        onClick={() => toggleExpand(cls.id)}
                                    >
                                        <button className="p-1 hover:bg-muted rounded text-muted-foreground">
                                            {expandedClasses[cls.id] ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                                        </button>
                                        <div className="flex flex-col">
                                            <span className="font-semibold text-lg text-foreground flex items-center gap-2">
                                                <Layers size={18} className="text-primary" />
                                                Class {cls.className}
                                            </span>
                                            <span className="text-xs text-muted-foreground">{cls.sections ? cls.sections.length : 0} Sections • Order: {cls.order}</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => handleAddSection(cls.id)}
                                            className="text-sm bg-secondary text-secondary-foreground px-3 py-1.5 rounded-md hover:bg-secondary/80 transition-colors flex items-center gap-1"
                                        >
                                            <Plus size={14} /> Add Section
                                        </button>
                                        <button onClick={() => handleEditClass(cls)} className="p-2 text-blue-500 hover:bg-blue-500/10 rounded-md transition-colors"><Pencil size={16} /></button>
                                        <button onClick={() => handleDeleteClass(cls.id)} className="p-2 text-red-500 hover:bg-red-500/10 rounded-md transition-colors"><Trash2 size={16} /></button>
                                    </div>
                                </div>

                                {expandedClasses[cls.id] && (
                                    <div className="border-t border-border bg-muted/20 p-4 pl-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 animate-in slide-in-from-top-2 duration-200">
                                        {cls.sections && cls.sections.length > 0 ? (
                                            cls.sections.map((sec: any) => (
                                                <div key={sec.id} className="bg-background border border-border p-3 rounded-lg flex justify-between items-center group">
                                                    <div>
                                                        <span className="font-bold text-foreground">Section {sec.sectionName}</span>
                                                        {sec.maxStrength && <span className="text-xs text-muted-foreground ml-2">({sec.maxStrength} students)</span>}
                                                    </div>
                                                    <button onClick={() => handleDeleteSection(sec.id)} className="text-muted-foreground hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all">
                                                        <Trash2 size={14} />
                                                    </button>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="col-span-full text-sm text-muted-foreground italic">No sections created yet.</div>
                                        )}
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                </div>
            )}

            {/* CLASS MODAL */}
            <Modal
                isOpen={isClassModalOpen}
                onClose={() => setIsClassModalOpen(false)}
                title={editingClass ? "Edit Class" : "Add New Class"}
            >
                <form onSubmit={submitClass} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-muted-foreground mb-1">Class Name</label>
                        <input
                            type="text"
                            required
                            placeholder="e.g. I, II, X, LKG"
                            className="w-full bg-background border border-border rounded-lg px-3 py-2 text-foreground focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                            value={classForm.className}
                            onChange={(e) => setClassForm({ ...classForm, className: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-muted-foreground mb-1">Display Order</label>
                        <input
                            type="number"
                            required
                            className="w-full bg-background border border-border rounded-lg px-3 py-2 text-foreground focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                            value={classForm.order}
                            onChange={(e) => setClassForm({ ...classForm, order: parseInt(e.target.value) })}
                        />
                        <p className="text-xs text-muted-foreground mt-1">Used for sorting (1 comes before 2)</p>
                    </div>
                    <div className="flex justify-end gap-3 pt-4 border-t border-border mt-6">
                        <button type="button" onClick={() => setIsClassModalOpen(false)} className="px-4 py-2 rounded-lg border border-border hover:bg-muted text-foreground transition-colors">Cancel</button>
                        <button type="submit" className="px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">Save Class</button>
                    </div>
                </form>
            </Modal>

            {/* SECTION MODAL */}
            <Modal
                isOpen={isSectionModalOpen}
                onClose={() => setIsSectionModalOpen(false)}
                title="Add Section"
            >
                <form onSubmit={submitSection} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-muted-foreground mb-1">Section Name</label>
                        <input
                            type="text"
                            required
                            placeholder="e.g. A, B, Red, Blue"
                            className="w-full bg-background border border-border rounded-lg px-3 py-2 text-foreground focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                            value={sectionForm.sectionName}
                            onChange={(e) => setSectionForm({ ...sectionForm, sectionName: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-muted-foreground mb-1">Max Strength</label>
                        <input
                            type="number"
                            required
                            className="w-full bg-background border border-border rounded-lg px-3 py-2 text-foreground focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                            value={sectionForm.maxStrength}
                            onChange={(e) => setSectionForm({ ...sectionForm, maxStrength: parseInt(e.target.value) })}
                        />
                    </div>
                    <div className="flex justify-end gap-3 pt-4 border-t border-border mt-6">
                        <button type="button" onClick={() => setIsSectionModalOpen(false)} className="px-4 py-2 rounded-lg border border-border hover:bg-muted text-foreground transition-colors">Cancel</button>
                        <button type="submit" className="px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">Add Section</button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
