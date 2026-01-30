import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Layout from '../../../components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../components/ui/table';
import { Badge } from '../../../components/ui/badge';
import { Loader2, Plus, Search, Eye } from 'lucide-react';
import staffService from '../../../services/staffService';

// Define Staff Interface locally for now or import from DTOs if shared lib available
interface Staff {
    id: number;
    staffCode: string;
    staffName: string;
    departmentName: string;
    designationName: string;
    employmentTypeName: string;
    mobile: string;
    status: number;
    profilePhotoPath: string;
}

export default function StaffList() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [staffList, setStaffList] = useState<Staff[]>([]);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        loadStaff();
    }, []);

    const loadStaff = async () => {
        try {
            const data = await staffService.getAllStaff();
            setStaffList(data);
        } catch (error) {
            console.error("Failed to load staff", error);
        } finally {
            setLoading(false);
        }
    };

    const filteredStaff = staffList.filter(staff =>
        staff.staffName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        staff.staffCode.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getStatusBadge = (status: number) => {
        switch (status) {
            case 0: return <Badge variant="secondary">Draft</Badge>;
            case 1: return <Badge className="bg-green-600">Active</Badge>;
            case 2: return <Badge variant="destructive">Inactive</Badge>;
            default: return <Badge variant="outline">Unknown</Badge>;
        }
    };

    return (
        <Layout>
            <Head><title>Staff Directory | SchoolERP</title></Head>

            <div className="container mx-auto p-6 max-w-7xl space-y-8">
                <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                    <div>
                        <h1 className="text-3xl font-bold bg-gradient-to-r from-teal-600 to-emerald-600 bg-clip-text text-transparent">Staff Directory</h1>
                        <p className="text-muted-foreground mt-1">Manage all employees</p>
                    </div>
                    <Button onClick={() => router.push('/school-admin/staff/register')} className="bg-teal-600 hover:bg-teal-700 shadow-lg shadow-teal-500/20">
                        <Plus className="mr-2 h-4 w-4" /> Add New Staff
                    </Button>
                </div>

                <div className="flex items-center gap-2 max-w-sm">
                    <div className="relative w-full">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search by Name or Code..."
                            className="pl-8"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <Card className="border-border/50 shadow-sm bg-white/50 backdrop-blur-sm dark:bg-[#0F0F16]/50">
                    <CardContent className="p-0">
                        {loading ? (
                            <div className="flex justify-center p-8"><Loader2 className="animate-spin text-teal-600" /></div>
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Staff Code</TableHead>
                                        <TableHead>Name</TableHead>
                                        <TableHead>Department</TableHead>
                                        <TableHead>Designation</TableHead>
                                        <TableHead>Type</TableHead>
                                        <TableHead>Mobile</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredStaff.length === 0 ? (
                                        <TableRow><TableCell colSpan={8} className="text-center py-8 text-muted-foreground">No records found</TableCell></TableRow>
                                    ) : (
                                        filteredStaff.map((staff) => (
                                            <TableRow key={staff.id} className="hover:bg-muted/5">
                                                <TableCell className="font-mono text-xs">{staff.staffCode}</TableCell>
                                                <TableCell className="font-medium flex items-center gap-2">
                                                    {staff.profilePhotoPath && (
                                                        <img
                                                            src={`http://localhost:5001/${staff.profilePhotoPath}`}
                                                            alt=""
                                                            className="h-8 w-8 rounded-full object-cover border"
                                                            onError={(e) => (e.currentTarget.style.display = 'none')}
                                                        />
                                                    )}
                                                    {staff.staffName}
                                                </TableCell>
                                                <TableCell>{staff.departmentName}</TableCell>
                                                <TableCell>{staff.designationName}</TableCell>
                                                <TableCell>{staff.employmentTypeName}</TableCell>
                                                <TableCell>{staff.mobile}</TableCell>
                                                <TableCell>{getStatusBadge(staff.status)}</TableCell>
                                                <TableCell className="text-right">
                                                    <Button variant="ghost" size="sm" onClick={() => router.push(`/school-admin/staff/${staff.id}`)}>
                                                        <Eye size={16} className="text-gray-500" />
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        )}
                    </CardContent>
                </Card>
            </div>
        </Layout>
    );
}
