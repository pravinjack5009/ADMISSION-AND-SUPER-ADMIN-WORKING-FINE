
import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Tag, Book, Users, FileText, Globe, Link, Pencil } from 'lucide-react';
import { mastersService } from '@/services/mastersService';
import Modal from '@/components/common/Modal';
import Swal from 'sweetalert2';

// Master Types Definition
const MASTER_TYPES = [
    { id: 'categories', label: 'Categories', icon: Tag, apiGet: mastersService.getCategories, apiAdd: mastersService.addCategory, apiUpdate: mastersService.updateCategory, apiDelete: mastersService.deleteCategory, field: 'categoryName' },
    { id: 'religions', label: 'Religions', icon: Globe, apiGet: mastersService.getReligions, apiAdd: mastersService.addReligion, apiUpdate: mastersService.updateReligion, apiDelete: mastersService.deleteReligion, field: 'religionName' },
    { id: 'castes', label: 'Castes', icon: Users, apiGet: mastersService.getCastes, apiAdd: mastersService.addCaste, apiUpdate: mastersService.updateCaste, apiDelete: mastersService.deleteCaste, field: 'casteName' },
    { id: 'caste-categories', label: 'Caste Categories', icon: Users, apiGet: mastersService.getCasteCategories, apiAdd: mastersService.addCasteCategory, apiUpdate: mastersService.updateCasteCategory, apiDelete: mastersService.deleteCasteCategory, field: 'categoryName' },
    { id: 'documents', label: 'Documents', icon: FileText, apiGet: mastersService.getDocuments, apiAdd: mastersService.addDocument, apiUpdate: mastersService.updateDocument, apiDelete: mastersService.deleteDocument, field: 'documentName' },
    { id: 'references', label: 'References', icon: Link, apiGet: mastersService.getReferences, apiAdd: mastersService.addReference, apiUpdate: mastersService.updateReference, apiDelete: mastersService.deleteReference, field: 'referenceName' },
    { id: 'sources', label: 'Sources', icon: Book, apiGet: mastersService.getSources, apiAdd: mastersService.addSource, apiUpdate: mastersService.updateSource, apiDelete: mastersService.deleteSource, field: 'sourceName' },
];

export default function CommonMastersTab() {
    const [activeTab, setActiveTab] = useState(MASTER_TYPES[0]);
    const [data, setData] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [inputValue, setInputValue] = useState('');
    const [editingItem, setEditingItem] = useState<any>(null);

    useEffect(() => {
        fetchData();
    }, [activeTab]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const res = await activeTab.apiGet();
            setData(res.data);
        } catch (error) {
            console.error("Failed to fetch data", error);
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (item: any) => {
        setEditingItem(item);
        setInputValue(item[activeTab.field]);
        setIsModalOpen(true);
    };

    const handleDelete = async (id: number) => {
        const result = await Swal.fire({
            title: 'Are you sure?',
            text: `Delete this ${activeTab.label.slice(0, -1)}?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Yes, delete it!'
        });

        if (result.isConfirmed) {
            try {
                if (activeTab.apiDelete) {
                    await activeTab.apiDelete(id);
                    fetchData();
                    Swal.fire('Deleted!', 'Item has been deleted.', 'success');
                }
            } catch (error) {
                console.error("Failed to delete", error);
                Swal.fire('Error!', 'Failed to delete item.', 'error');
            }
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const payload = { [activeTab.field]: inputValue, isActive: true };
            // For common masters, we often just need SchoolId which is handled by backend or simpler payload

            if (editingItem && activeTab.apiUpdate) {
                await activeTab.apiUpdate(editingItem.id, payload);
                Swal.fire({
                    icon: 'success',
                    title: 'Updated!',
                    text: `${activeTab.label.slice(0, -1)} updated successfully`,
                    timer: 1500,
                    showConfirmButton: false
                });
            } else {
                await activeTab.apiAdd(payload);
                Swal.fire({
                    icon: 'success',
                    title: 'Saved!',
                    text: `${activeTab.label.slice(0, -1)} added successfully`,
                    timer: 1500,
                    showConfirmButton: false
                });
            }

            setInputValue('');
            setEditingItem(null);
            setIsModalOpen(false);
            fetchData();
        } catch (error) {
            console.error("Failed to save", error);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Failed to save item',
            });
        }
    };

    return (
        <div className="flex flex-col md:flex-row gap-6 h-[600px]">
            {/* Sidebar */}
            <div className="w-full md:w-64 flex flex-col gap-2 overflow-y-auto pr-2">
                {MASTER_TYPES.map(type => {
                    const Icon = type.icon;
                    return (
                        <button
                            key={type.id}
                            onClick={() => setActiveTab(type)}
                            className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab.id === type.id
                                ? 'bg-primary/10 text-primary'
                                : 'hover:bg-muted text-muted-foreground'
                                }`}
                        >
                            <Icon size={18} />
                            {type.label}
                        </button>
                    );
                })}
            </div>

            {/* Content Area */}
            <div className="flex-1 flex flex-col bg-card border border-border rounded-xl overflow-hidden shadow-sm">
                <div className="p-4 border-b border-border flex justify-between items-center bg-muted/20">
                    <h3 className="font-semibold text-foreground flex items-center gap-2">
                        <activeTab.icon size={20} className="text-primary" />
                        Manage {activeTab.label}
                    </h3>
                    <button
                        onClick={() => {
                            setEditingItem(null);
                            setInputValue('');
                            setIsModalOpen(true);
                        }}
                        className="bg-primary text-primary-foreground px-3 py-1.5 rounded-md text-sm flex items-center gap-2 hover:bg-primary/90 transition-colors"
                    >
                        <Plus size={16} /> Add New
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-4">
                    {loading ? (
                        <div className="text-center py-10 text-muted-foreground">Loading...</div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                            {data.map((item: any) => (
                                <div key={item.id} className="group flex items-center justify-between p-3 bg-background border border-border rounded-lg hover:border-primary/50 transition-colors">
                                    <span className="font-medium text-foreground">{item[activeTab.field]}</span>
                                    {/* Delete not fully implemented in backend yet for generics, placeholder UI */}
                                    <div className="flex gap-2">
                                        <button onClick={() => handleEdit(item)} className="text-muted-foreground hover:text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Pencil size={16} />
                                        </button>
                                        <button onClick={() => handleDelete(item.id)} className="text-muted-foreground hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                            {data.length === 0 && (
                                <div className="col-span-full text-center py-8 text-muted-foreground italic">
                                    No records found.
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={`${editingItem ? 'Edit' : 'Add New'} ${activeTab.label.slice(0, -1)}`}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-muted-foreground mb-1">Name</label>
                        <input
                            type="text"
                            required
                            placeholder={`Enter ${activeTab.label.slice(0, -1)} Name`}
                            className="w-full bg-background border border-border rounded-lg px-3 py-2 text-foreground focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                        />
                    </div>
                    <div className="flex justify-end gap-3 pt-4 border-t border-border mt-6">
                        <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded-lg border border-border hover:bg-muted text-foreground transition-colors">Cancel</button>
                        <button type="submit" className="px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">Save</button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
