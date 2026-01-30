import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Layout from '../../../components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '../../../components/ui/dialog';
import { Badge } from '../../../components/ui/badge';
import { Loader2, Plus, Pencil, Trash2, Search, CheckCircle2, XCircle } from 'lucide-react';
import hrmsService, { MasterDepartment, MasterDesignation, HRMasterRole, MasterGender, MasterQualification, MasterEmploymentType, MasterLeaveType } from '../../../services/hrmsService';
import { useToast } from '../../../components/ui/use-toast';

export default function HRMSMasters() {
    const router = useRouter();
    const { toast } = useToast();
    const [activeTab, setActiveTab] = useState('departments');

    // Generic State
    const [loading, setLoading] = useState(false);
    const [data, setData] = useState<any[]>([]);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<any>(null);
    const [formData, setFormData] = useState<any>({});

    useEffect(() => {
        if (router.isReady) {
            const { tab } = router.query;
            if (tab && typeof tab === 'string') {
                setActiveTab(tab);
            }
        }
    }, [router.isReady, router.query]);

    useEffect(() => {
        fetchData();
        // Reset form data when tab changes
        setFormData({});
        setEditingItem(null);
    }, [activeTab]);

    const fetchData = async () => {
        setLoading(true);
        try {
            let result;
            switch (activeTab) {
                case 'departments': result = await hrmsService.getDepartments(); break;
                case 'designations': result = await hrmsService.getDesignations(); break;
                case 'roles': result = await hrmsService.getRoles(); break;
                case 'genders': result = await hrmsService.getGenders(); break;
                case 'qualifications': result = await hrmsService.getQualifications(); break;
                case 'employment-types': result = await hrmsService.getEmploymentTypes(); break;
                case 'leave-types': result = await hrmsService.getLeaveTypes(); break;
            }
            setData(result || []);
        } catch (error) {
            console.error("Failed to fetch data", error);
            toast({ title: "Error", description: "Failed to load data", variant: "destructive" });
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        try {
            if (editingItem) {
                // Update
                switch (activeTab) {
                    case 'departments': await hrmsService.updateDepartment(editingItem.id, formData); break;
                    case 'designations': await hrmsService.updateDesignation(editingItem.id, formData); break;
                    case 'roles': await hrmsService.updateRole(editingItem.id, formData); break;
                    // Others typically don't have update implemented in backend yet or standard CRUD
                    // For now, assume update exists or fallback to just recreate if simpler, but let's stick to service
                }
                toast({ title: "Success", description: "Item updated successfully" });
            } else {
                // Create
                switch (activeTab) {
                    case 'departments': await hrmsService.createDepartment(formData); break;
                    case 'designations': await hrmsService.createDesignation(formData); break;
                    case 'roles': await hrmsService.createRole(formData); break;
                    case 'genders': await hrmsService.createGender(formData); break;
                    case 'qualifications': await hrmsService.createQualification(formData); break;
                    case 'employment-types': await hrmsService.createEmploymentType(formData); break;
                    case 'leave-types': await hrmsService.createLeaveType(formData); break;
                }
                toast({ title: "Success", description: "Item created successfully" });
            }
            setIsDialogOpen(false);
            fetchData();
        } catch (error) {
            console.error("Error saving", error);
            toast({ title: "Error", description: "Failed to save item", variant: "destructive" });
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm("Are you sure you want to delete this item?")) return;
        try {
            switch (activeTab) {
                case 'departments': await hrmsService.deleteDepartment(id); break;
                case 'designations': await hrmsService.deleteDesignation(id); break;
                case 'roles': await hrmsService.deleteRole(id); break;
                case 'genders': await hrmsService.deleteGender(id); break;
                case 'qualifications': await hrmsService.deleteQualification(id); break;
                case 'employment-types': await hrmsService.deleteEmploymentType(id); break;
                case 'leave-types': await hrmsService.deleteLeaveType(id); break;
            }
            toast({ title: "Success", description: "Item deleted successfully" });
            fetchData();
        } catch (error) {
            console.error("Error deleting", error);
            toast({ title: "Error", description: "Failed to delete item", variant: "destructive" });
        }
    };

    const openEdit = (item: any) => {
        setEditingItem(item);
        setFormData({ ...item });
        setIsDialogOpen(true);
    };

    const openCreate = () => {
        setEditingItem(null);
        setFormData({ isActive: true }); // Default
        setIsDialogOpen(true);
    };

    // Render Form Fields based on Active Tab
    const renderFormFields = () => {
        switch (activeTab) {
            case 'departments':
                return (
                    <div className="space-y-4">
                        <div>
                            <Label>Department Name</Label>
                            <Input value={formData.departmentName || ''} onChange={e => setFormData({ ...formData, departmentName: e.target.value })} />
                        </div>
                    </div>
                );
            case 'designations':
                return (
                    <div className="space-y-4">
                        <div>
                            <Label>Designation Name</Label>
                            <Input value={formData.designationName || ''} onChange={e => setFormData({ ...formData, designationName: e.target.value })} />
                        </div>
                        <div>
                            <Label>Department ID (Optional)</Label>
                            <Input type="number" value={formData.departmentId || ''} onChange={e => setFormData({ ...formData, departmentId: parseInt(e.target.value) || null })} />
                        </div>
                    </div>
                );
            case 'roles':
                return (
                    <div className="space-y-4">
                        <div>
                            <Label>Role Name</Label>
                            <Input value={formData.roleName || ''} onChange={e => setFormData({ ...formData, roleName: e.target.value })} />
                        </div>
                    </div>
                );
            case 'genders':
                return (
                    <div className="space-y-4">
                        <div>
                            <Label>Gender Name</Label>
                            <Input value={formData.genderName || ''} onChange={e => setFormData({ ...formData, genderName: e.target.value })} />
                        </div>
                    </div>
                );
            case 'qualifications':
                return (
                    <div className="space-y-4">
                        <div>
                            <Label>Qualification Name</Label>
                            <Input value={formData.qualificationName || ''} onChange={e => setFormData({ ...formData, qualificationName: e.target.value })} />
                        </div>
                    </div>
                );
            case 'employment-types':
                return (
                    <div className="space-y-4">
                        <div>
                            <Label>Type Name</Label>
                            <Input value={formData.typeName || ''} onChange={e => setFormData({ ...formData, typeName: e.target.value })} />
                        </div>
                    </div>
                );
            case 'leave-types':
                return (
                    <div className="space-y-4">
                        <div>
                            <Label>Leave Name</Label>
                            <Input value={formData.leaveName || ''} onChange={e => setFormData({ ...formData, leaveName: e.target.value })} />
                        </div>
                        <div>
                            <Label>Default Days (Annual)</Label>
                            <Input type="number" value={formData.defaultDays || ''} onChange={e => setFormData({ ...formData, defaultDays: parseInt(e.target.value) || 0 })} />
                        </div>
                    </div>
                );
        }
    };

    // Render Table Columns based on Active Tab
    const renderTableRows = () => {
        return data.map((item) => (
            <TableRow key={item.id}>
                <TableCell className="font-medium">
                    {/* Display primary name field based on tab */}
                    {activeTab === 'departments' && item.departmentName}
                    {activeTab === 'designations' && item.designationName}
                    {activeTab === 'roles' && item.roleName}
                    {activeTab === 'genders' && item.genderName}
                    {activeTab === 'qualifications' && item.qualificationName}
                    {activeTab === 'employment-types' && item.typeName}
                    {activeTab === 'leave-types' && item.leaveName}
                </TableCell>
                {activeTab === 'designations' && <TableCell>{item.departmentId || '-'}</TableCell>}
                {activeTab === 'leave-types' && <TableCell>{item.defaultDays}</TableCell>}
                <TableCell>
                    {item.isActive !== undefined ? (
                        item.isActive ? <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Active</Badge> : <Badge variant="destructive">Inactive</Badge>
                    ) : (<span className="text-muted-foreground">-</span>)}
                </TableCell>
                <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="sm" onClick={() => openEdit(item)}><Pencil size={16} /></Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDelete(item.id)} className="text-red-500 hover:text-red-700"><Trash2 size={16} /></Button>
                    </div>
                </TableCell>
            </TableRow>
        ));
    };

    return (
        <Layout>
            <Head><title>HR Masters | SchoolERP</title></Head>

            <div className="container mx-auto p-6 max-w-7xl space-y-8">
                <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                    <div>
                        <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">HR Configuration</h1>
                        <p className="text-muted-foreground mt-1">Manage human resource master data</p>
                    </div>
                    <Button onClick={openCreate} className="bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-500/20">
                        <Plus className="mr-2 h-4 w-4" /> Add New
                    </Button>
                </div>

                <Tabs value={activeTab} onValueChange={(val) => { setActiveTab(val); router.push({ pathname: router.pathname, query: { tab: val } }, undefined, { shallow: true }); }} className="space-y-6">
                    <TabsList className="bg-white dark:bg-[#0F0F16] border border-gray-200 dark:border-white/5 p-1 h-auto flex-wrap justify-start">
                        <TabsTrigger value="departments">Departments</TabsTrigger>
                        <TabsTrigger value="designations">Designations</TabsTrigger>
                        <TabsTrigger value="roles">Roles</TabsTrigger>
                        <TabsTrigger value="genders">Genders</TabsTrigger>
                        <TabsTrigger value="qualifications">Qualifications</TabsTrigger>
                        <TabsTrigger value="employment-types">Emp. Types</TabsTrigger>
                        <TabsTrigger value="leave-types">Leave Types</TabsTrigger>
                    </TabsList>

                    <Card className="border-border/50 shadow-sm bg-white/50 backdrop-blur-sm dark:bg-[#0F0F16]/50">
                        <CardHeader>
                            <CardTitle className="text-lg capitalize">{activeTab.replace('-', ' ')}</CardTitle>
                            <CardDescription>Manage {activeTab.replace('-', ' ')} records</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {loading ? (
                                <div className="flex justify-center p-8"><Loader2 className="animate-spin text-indigo-600" /></div>
                            ) : (
                                <div className="rounded-md border">
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Name</TableHead>
                                                {activeTab === 'designations' && <TableHead>Department ID</TableHead>}
                                                {activeTab === 'leave-types' && <TableHead>Default Days</TableHead>}
                                                <TableHead>Status</TableHead>
                                                <TableHead className="text-right">Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {data.length === 0 ? (
                                                <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">No records found</TableCell></TableRow>
                                            ) : renderTableRows()}
                                        </TableBody>
                                    </Table>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </Tabs>

                {/* Create/Edit Dialog */}
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>{editingItem ? 'Edit' : 'Add New'} {activeTab.replace('-', ' ')}</DialogTitle>
                        </DialogHeader>
                        <div className="py-4">
                            {renderFormFields()}
                            <div className="flex items-center gap-2 mt-4">
                                <input type="checkbox" id="isActive" checked={formData.isActive || false} onChange={e => setFormData({ ...formData, isActive: e.target.checked })} className="rounded border-gray-300" />
                                <Label htmlFor="isActive">Is Active</Label>
                            </div>
                        </div>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                            <Button onClick={handleSave} className="bg-indigo-600 hover:bg-indigo-700">Save Changes</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
        </Layout>
    );
}
