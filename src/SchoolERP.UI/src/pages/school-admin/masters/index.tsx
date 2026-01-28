
import { useRouter } from 'next/router';
import React, { useState, useEffect } from 'react';
import Layout from '@/components/layout/Layout';
import { Calendar, Layers, Database, Settings } from 'lucide-react';
import AcademicYearTab from '@/components/masters/AcademicYearTab';
import ClassSectionTab from '@/components/masters/ClassSectionTab';
import CommonMastersTab from '@/components/masters/CommonMastersTab';
import DependentMastersTab from '@/components/masters/DependentMastersTab';
import ClassWorkingDaysTab from '@/components/masters/ClassWorkingDaysTab';

export default function MastersPage() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState('academic');

    useEffect(() => {
        if (router.isReady && router.query.tab) {
            setActiveTab(String(router.query.tab));
        }
    }, [router.isReady, router.query.tab]);

    const handleTabChange = (tabId: string) => {
        setActiveTab(tabId);
        router.push({
            pathname: router.pathname,
            query: { ...router.query, tab: tabId }
        }, undefined, { shallow: true });
    };

    const tabs = [
        { id: 'academic', label: 'Academic Years', icon: Calendar, component: AcademicYearTab },
        { id: 'classes', label: 'Classes & Sections', icon: Layers, component: ClassSectionTab },
        { id: 'common', label: 'Common Masters', icon: Database, component: CommonMastersTab },
        { id: 'dependent', label: 'Dependent Data', icon: Settings, component: DependentMastersTab },
        { id: 'working-days', label: 'Working Days', icon: Calendar, component: ClassWorkingDaysTab },
    ];

    const ActiveComponent = tabs.find(t => t.id === activeTab)?.component || AcademicYearTab;

    return (
        <Layout>
            <div className="space-y-6">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg text-primary">
                        <Settings size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-foreground">Master Settings</h1>
                        <p className="text-muted-foreground text-sm">Manage academic years, classes, and general configurations.</p>
                    </div>
                </div>

                <div className="bg-card border border-border rounded-xl shadow-sm min-h-[700px] flex flex-col">
                    <div className="flex border-b border-border">
                        {tabs.map(tab => {
                            const Icon = tab.icon;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => handleTabChange(tab.id)}
                                    className={`flex items-center gap-2 px-6 py-4 text-sm font-medium transition-all relative ${activeTab === tab.id
                                        ? 'text-primary'
                                        : 'text-muted-foreground hover:bg-muted/50'
                                        }`}
                                >
                                    <Icon size={18} />
                                    {tab.label}
                                    {activeTab === tab.id && (
                                        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-t-full" />
                                    )}
                                </button>
                            );
                        })}
                    </div>

                    <div className="p-6 flex-1">
                        <ActiveComponent />
                    </div>
                </div>
            </div>
        </Layout>
    );
}
