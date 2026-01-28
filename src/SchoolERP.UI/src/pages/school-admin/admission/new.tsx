import React from 'react';
import Layout from '@/components/layout/Layout';
import AdmissionWizard from '@/components/admission/AdmissionWizard';

export default function NewAdmissionPage() {
    return (
        <Layout>
            <div className="p-6">
                <AdmissionWizard />
            </div>
        </Layout>
    );
}
