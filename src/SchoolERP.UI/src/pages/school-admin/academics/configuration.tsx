import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '@/components/layout/Layout';
import { Users, BookOpen, GraduationCap, Briefcase } from 'lucide-react';

import ManageStaff from '@/components/academics/ManageStaff';
import ManageSubjects from '@/components/academics/ManageSubjects';
import ClassTeacherMappingTab from '@/components/academics/ClassTeacherMappingTab';
import SubjectTeacherMappingTab from '@/components/academics/SubjectTeacherMappingTab';

export default function AcademicConfigurationPage() {
    const router = useRouter();
    const { tab } = router.query;
    const [activeTab, setActiveTab] = useState('subjects');

    const tabs = [
        { id: 'subjects', label: 'Subjects', icon: BookOpen, component: ManageSubjects },
        { id: 'staff', label: 'Staff Directory', icon: Users, component: ManageStaff },
        { id: 'class-teacher', label: 'Class Teacher Mapping', icon: GraduationCap, component: ClassTeacherMappingTab },
        { id: 'subject-teacher', label: 'Subject Teacher Mapping', icon: Briefcase, component: SubjectTeacherMappingTab },
    ];

    useEffect(() => {
        if (tab && typeof tab === 'string') {
            setActiveTab(tab);
        }
    }, [tab]);

    const handleTabChange = (id: string) => {
        setActiveTab(id);
        router.push({
            pathname: router.pathname,
            query: { tab: id }
        }, undefined, { shallow: true });
    };

    const ActiveComponent = tabs.find(t => t.id === activeTab)?.component || ManageSubjects;

    return (
        <Layout>
            <div className="p-6 space-y-6">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Academic Configuration</h1>
                        <p className="text-muted-foreground">Manage subjects, staff, and teacher allocations.</p>
                    </div>
                </div>

                <div className="flex border-b border-border overflow-x-auto">
                    {tabs.map(tabItem => {
                        const Icon = tabItem.icon;
                        return (
                            <button
                                key={tabItem.id}
                                onClick={() => handleTabChange(tabItem.id)}
                                className={`flex items-center gap-2 px-6 py-3 border-b-2 font-medium transition-colors whitespace-nowrap ${activeTab === tabItem.id
                                        ? 'border-primary text-primary'
                                        : 'border-transparent text-muted-foreground hover:text-foreground'
                                    }`}
                            >
                                <Icon size={18} />
                                {tabItem.label}
                            </button>
                        );
                    })}
                </div>

                <div className="mt-6">
                    <ActiveComponent />
                </div>
            </div>
        </Layout>
    );
}
