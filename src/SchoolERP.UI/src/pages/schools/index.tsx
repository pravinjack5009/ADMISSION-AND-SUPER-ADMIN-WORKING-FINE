import { useEffect, useState } from 'react';
import Layout from '@/components/layout/Layout';
import api from '@/lib/axios';
import { Loader2, Plus, Search, MoreVertical, Building2, CheckCircle, XCircle, Edit2, Key, Layers } from 'lucide-react';
import Link from 'next/link';
import clsx from 'clsx';
import { motion } from 'framer-motion';

interface School {
    schoolId: string;
    schoolName: string;
    schoolCode: string;
    primaryContactEmail: string;
    isActive: boolean;
    createdAt: string;
    moduleCount: number;
    address?: string;
}

export default function SchoolList() {
    const [schools, setSchools] = useState<School[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    // --- State: Modules ---
    const [selectedSchool, setSelectedSchool] = useState<any>(null);
    const [modules, setModules] = useState<{ moduleName: string; isEnabled: boolean }[]>([]);
    const [showModuleModal, setShowModuleModal] = useState(false);

    // --- State: Edit School ---
    const [showEditModal, setShowEditModal] = useState(false);
    const [editFormData, setEditFormData] = useState({ schoolId: '', schoolName: '', address: '', primaryContactEmail: '' });

    // --- State: Reset Password ---
    const [showResetModal, setShowResetModal] = useState(false);
    const [resetPasswordData, setResetPasswordData] = useState({ schoolId: '', newPassword: '' });

    useEffect(() => {
        fetchSchools();
    }, []);

    const fetchSchools = async () => {
        try {
            const response = await api.get('/SuperAdmin/schools');
            setSchools(response.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    // --- Handlers: Status ---
    const handleStatusToggle = async (schoolId: string, currentStatus: boolean) => {
        try {
            // Optimistic Update
            setSchools(schools.map(s =>
                s.schoolId === schoolId ? { ...s, isActive: !currentStatus } : s
            ));

            await api.patch(`/SuperAdmin/schools/${schoolId}/status`, { isActive: !currentStatus });
        } catch (err) {
            console.error("Failed to update status", err);
            // Revert on failure
            setSchools(schools.map(s =>
                s.schoolId === schoolId ? { ...s, isActive: currentStatus } : s
            ));
        }
    };

    // --- Handlers: Modules ---
    const openModuleModal = async (school: any) => {
        setSelectedSchool(school);
        setShowModuleModal(true);
        try {
            const response = await api.get(`/SuperAdmin/schools/${school.schoolId}/modules`);
            // Merge with default list to show all options
            // Keys must match Sidebar 'module' props
            const availableModules = [
                // "Admissions",
                "Student Information",
                "Human Resource",
                "Academics",
                // "Exam",
                "Finance",
                "Transport",
                "Hostel",
                "Library"
            ];
            const currentModules = response.data;

            const mergedModules = availableModules.map(name => ({
                moduleName: name,
                isEnabled: currentModules.find((m: any) => m.moduleName === name)?.isEnabled || false
            }));

            setModules(mergedModules);
        } catch (err) {
            console.error("Failed to fetch modules", err);
        }
    };

    const toggleModule = async (moduleName: string, currentStatus: boolean) => {
        try {
            setModules(modules.map(m =>
                m.moduleName === moduleName ? { ...m, isEnabled: !currentStatus } : m
            ));

            await api.post(`/SuperAdmin/schools/${selectedSchool.schoolId}/modules`, {
                moduleName,
                isEnabled: !currentStatus
            });
        } catch (err) {
            console.error("Failed to toggle module", err);
            setModules(modules.map(m =>
                m.moduleName === moduleName ? { ...m, isEnabled: currentStatus } : m
            ));
        }
    };

    // --- Handlers: Edit ---
    const openEditModal = (school: any) => {
        setEditFormData({
            schoolId: school.schoolId,
            schoolName: school.schoolName,
            address: school.address || '',
            primaryContactEmail: school.primaryContactEmail
        });
        setShowEditModal(true);
    };

    const handleEditSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.put(`/SuperAdmin/schools/${editFormData.schoolId}`, editFormData);

            // Optimistic Update
            setSchools(schools.map(s =>
                s.schoolId === editFormData.schoolId
                    ? { ...s, schoolName: editFormData.schoolName, address: editFormData.address, primaryContactEmail: editFormData.primaryContactEmail }
                    : s
            ));

            setShowEditModal(false);
        } catch (err) {
            console.error("Failed to update school", err);
            alert("Failed to update school details.");
        }
    };

    // --- Handlers: Reset Password ---
    const openResetModal = (school: any) => {
        setResetPasswordData({
            schoolId: school.schoolId,
            newPassword: ''
        });
        setShowResetModal(true);
    };

    const handleResetSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post(`/SuperAdmin/schools/${resetPasswordData.schoolId}/reset-password`, { newPassword: resetPasswordData.newPassword });
            alert("Admin password reset successfully.");
            setShowResetModal(false);
        } catch (err: any) {
            console.error("Failed to reset password", err);
            alert("Failed to reset password: " + (err.response?.data || "Unknown Error"));
        }
    };

    const filteredSchools = schools.filter(s =>
        s.schoolName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.schoolCode.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <Layout>
            <div className="space-y-6">
                {/* Header Actions */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold">Manage Schools</h1>
                        <p className="text-gray-400 text-sm">Overview of all registered tenants.</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <Search className="absolute left-3 top-2.5 text-gray-500" size={18} />
                            <input
                                type="text"
                                placeholder="Search schools..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="bg-input border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-ring shadow-sm dark:shadow-none placeholder-muted-foreground transition-colors duration-300 w-64"
                            />
                        </div>
                        <Link href="/schools/new">
                            <button className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2.5 rounded-xl font-medium transition-colors shadow-lg shadow-indigo-500/20">
                                <Plus size={18} /> Add School
                            </button>
                        </Link>
                    </div>
                </div>

                {/* Table Card */}
                <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm dark:shadow-xl transition-colors duration-300">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-muted/50 border-b border-border text-muted-foreground text-sm">
                                    <th className="p-4 font-medium pl-6">School Name</th>
                                    <th className="p-4 font-medium">Code</th>
                                    <th className="p-4 font-medium">Status</th>
                                    <th className="p-4 font-medium">Modules</th>
                                    <th className="p-4 font-medium text-right pr-6">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan={5} className="p-12 text-center text-gray-500">
                                            <Loader2 className="animate-spin h-6 w-6 mx-auto mb-2" />
                                            Loading tenants...
                                        </td>
                                    </tr>
                                ) : filteredSchools.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="p-12 text-center text-gray-500">
                                            No schools found matching your search.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredSchools.map((school, idx) => (
                                        <motion.tr
                                            key={school.schoolId}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: idx * 0.05 }}
                                            className="border-b border-border hover:bg-muted/30 transition-colors group"
                                        >
                                            <td className="p-4 pl-6">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-10 w-10 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center text-primary">
                                                        <Building2 size={20} />
                                                    </div>
                                                    <div>
                                                        <div className="font-semibold text-foreground">{school.schoolName}</div>
                                                        <div className="text-xs text-muted-foreground">{school.primaryContactEmail}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-4 text-sm font-mono text-muted-foreground">
                                                {school.schoolCode}
                                            </td>
                                            <td className="p-4">
                                                <button
                                                    onClick={() => handleStatusToggle(school.schoolId, school.isActive)}
                                                    className={clsx(
                                                        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border hover:opacity-80 transition-opacity",
                                                        school.isActive
                                                            ? "bg-green-500/10 text-green-400 border-green-500/20"
                                                            : "bg-red-500/10 text-red-400 border-red-500/20"
                                                    )}
                                                    title="Click to toggle status"
                                                >
                                                    {school.isActive ? <CheckCircle size={12} /> : <XCircle size={12} />}
                                                    {school.isActive ? 'Active' : 'Suspended'}
                                                </button>
                                            </td>
                                            <td className="p-4 text-sm text-gray-400">
                                                <span className="px-2.5 py-1 rounded-lg bg-muted border border-border text-xs text-muted-foreground font-mono">
                                                    {school.moduleCount} Enabled
                                                </span>
                                            </td>
                                            <td className="p-4 text-right pr-6">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button
                                                        onClick={() => openModuleModal(school)}
                                                        className="p-2 hover:bg-muted rounded-lg text-primary hover:text-primary/80 transition-colors"
                                                        title="Manage Modules"
                                                    >
                                                        <Layers size={18} />
                                                    </button>
                                                    <button
                                                        onClick={() => openEditModal(school)}
                                                        className="p-2 hover:bg-muted rounded-lg text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
                                                        title="Edit Details"
                                                    >
                                                        <Edit2 size={18} />
                                                    </button>
                                                    <button
                                                        onClick={() => openResetModal(school)}
                                                        className="p-2 hover:bg-muted rounded-lg text-yellow-600 dark:text-yellow-400 hover:text-yellow-700 dark:hover:text-yellow-300 transition-colors"
                                                        title="Reset Admin Password"
                                                    >
                                                        <Key size={18} />
                                                    </button>
                                                    <button className="p-2 hover:bg-muted rounded-lg text-muted-foreground hover:text-foreground transition-colors">
                                                        <MoreVertical size={18} />
                                                    </button>
                                                </div>
                                            </td>
                                        </motion.tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Edit School Modal */}
                {showEditModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="bg-card border border-border rounded-2xl w-full max-w-lg p-8 shadow-2xl transition-colors duration-300"
                        >
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-xl font-bold text-foreground">Edit School Details</h3>
                                <button
                                    onClick={() => setShowEditModal(false)}
                                    className="p-2 hover:bg-muted rounded-lg text-muted-foreground hover:text-foreground"
                                >
                                    <XCircle size={20} />
                                </button>
                            </div>

                            <form onSubmit={handleEditSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-muted-foreground mb-1">School Name</label>
                                    <input
                                        type="text"
                                        required
                                        value={editFormData.schoolName}
                                        onChange={(e) => setEditFormData({ ...editFormData, schoolName: e.target.value })}
                                        className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-ring transition-colors"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-muted-foreground mb-1">Address</label>
                                    <input
                                        type="text"
                                        value={editFormData.address}
                                        onChange={(e) => setEditFormData({ ...editFormData, address: e.target.value })}
                                        className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-ring transition-colors"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-muted-foreground mb-1">Contact Email</label>
                                    <input
                                        type="email"
                                        required
                                        value={editFormData.primaryContactEmail}
                                        onChange={(e) => setEditFormData({ ...editFormData, primaryContactEmail: e.target.value })}
                                        className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-ring transition-colors"
                                    />
                                </div>

                                <div className="mt-6 pt-6 flex justify-end gap-3 border-t border-border">
                                    <button
                                        type="button"
                                        onClick={() => setShowEditModal(false)}
                                        className="px-4 py-2 text-muted-foreground hover:text-foreground transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-medium transition-colors shadow-lg shadow-indigo-500/20"
                                    >
                                        Save Changes
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}

                {/* Reset Password Modal */}
                {showResetModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="bg-card border border-border rounded-2xl w-full max-w-sm p-6 shadow-2xl transition-colors duration-300"
                        >
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-xl font-bold text-foreground">Reset Password</h3>
                                <button
                                    onClick={() => setShowResetModal(false)}
                                    className="p-2 hover:bg-muted rounded-lg text-muted-foreground hover:text-foreground"
                                >
                                    <XCircle size={20} />
                                </button>
                            </div>

                            <form onSubmit={handleResetSubmit} className="space-y-4">
                                <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4 mb-4">
                                    <p className="text-sm text-yellow-600 dark:text-yellow-400">
                                        This will immediately change the password for the School Admin account of this school.
                                    </p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-muted-foreground mb-1">New Password</label>
                                    <input
                                        type="text"
                                        required
                                        minLength={6}
                                        value={resetPasswordData.newPassword}
                                        onChange={(e) => setResetPasswordData({ ...resetPasswordData, newPassword: e.target.value })}
                                        className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-ring font-mono transition-colors"
                                        placeholder="Enter new password"
                                    />
                                </div>

                                <div className="mt-6 pt-6 flex justify-end gap-3 border-t border-border">
                                    <button
                                        type="button"
                                        onClick={() => setShowResetModal(false)}
                                        className="px-4 py-2 text-muted-foreground hover:text-foreground transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-6 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl font-medium transition-colors shadow-lg shadow-red-500/20"
                                    >
                                        Reset Password
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}

                {/* Module Management Modal */}
                {showModuleModal && selectedSchool && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="bg-card border border-border rounded-2xl w-full max-w-md p-6 shadow-2xl transition-colors duration-300"
                        >
                            <div className="flex justify-between items-center mb-6">
                                <div>
                                    <h3 className="text-xl font-bold text-foreground">Manage Modules</h3>
                                    <p className="text-sm text-muted-foreground">{selectedSchool.schoolName}</p>
                                </div>
                                <button
                                    onClick={() => setShowModuleModal(false)}
                                    className="p-2 hover:bg-muted rounded-lg text-muted-foreground hover:text-foreground"
                                >
                                    <XCircle size={20} />
                                </button>
                            </div>

                            <div className="max-h-[60vh] overflow-y-auto pr-2 space-y-3 custom-scrollbar">
                                {modules.map((module) => (
                                    <div key={module.moduleName} className="flex items-center justify-between p-3 bg-background rounded-xl border border-border">
                                        <span className="font-medium text-foreground">{module.moduleName}</span>
                                        <button
                                            onClick={() => toggleModule(module.moduleName, module.isEnabled)}
                                            className={clsx(
                                                "w-12 h-6 rounded-full transition-colors relative flex-shrink-0",
                                                module.isEnabled ? "bg-primary" : "bg-muted-foreground/30"
                                            )}
                                        >
                                            <div className={clsx(
                                                "absolute top-1 w-4 h-4 rounded-full bg-white transition-all shadow-sm",
                                                module.isEnabled ? "left-7" : "left-1"
                                            )} />
                                        </button>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-6 pt-6 border-t border-border text-center">
                                <button
                                    onClick={() => setShowModuleModal(false)}
                                    className="px-6 py-2 bg-muted hover:bg-muted/80 text-foreground rounded-xl font-medium transition-colors"
                                >
                                    Done
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </div>
        </Layout>
    );
}
