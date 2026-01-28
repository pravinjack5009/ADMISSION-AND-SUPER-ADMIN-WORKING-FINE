import React, { useState } from 'react';
import Layout from '@/components/layout/Layout';
import { Users, TrendingUp, RefreshCw, ListOrdered } from 'lucide-react';

import AllocationTab from '@/components/admission/section-allotment/AllocationTab';
import PromotionTab from '@/components/admission/section-allotment/PromotionTab';
import SectionTransferTab from '@/components/admission/section-allotment/SectionTransferTab';
import RollNumberWizard from '@/components/admission/section-allotment/RollNumberWizard';

export default function SectionAllotmentPage() {
    const [activeTab, setActiveTab] = useState('allocation');

    const tabs = [
        { id: 'allocation', label: 'New Allocation', icon: Users, component: AllocationTab },
        { id: 'transfer', label: 'Section Transfer', icon: RefreshCw, component: SectionTransferTab },
        { id: 'promotion', label: 'Promotion', icon: TrendingUp, component: PromotionTab },
        { id: 'roll-numbers', label: 'Roll Numbers', icon: ListOrdered, component: RollNumberWizard },
    ];

    const ActiveComponent = tabs.find(t => t.id === activeTab)?.component || AllocationTab;

    return (
        <Layout>
            <div className="p-6 space-y-6">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Section Allotment & Promotion</h1>
                        <p className="text-muted-foreground">Manage student class/section allocation and academic progression.</p>
                    </div>
                </div>

                <div className="flex border-b border-border overflow-x-auto">
                    {tabs.map(tab => {
                        const Icon = tab.icon;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-2 px-6 py-3 border-b-2 font-medium transition-colors whitespace-nowrap ${activeTab === tab.id
                                        ? 'border-primary text-primary'
                                        : 'border-transparent text-muted-foreground hover:text-foreground'
                                    }`}
                            >
                                <Icon size={18} />
                                {tab.label}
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
