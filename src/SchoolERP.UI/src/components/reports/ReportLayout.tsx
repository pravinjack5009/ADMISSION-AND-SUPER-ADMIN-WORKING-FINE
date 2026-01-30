import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Download, Printer } from "lucide-react";

interface LayoutProps {
    title: string;
    children: React.ReactNode;
    onExport?: () => void;
    onPrint?: () => void;
}

export const ReportLayout: React.FC<LayoutProps> = ({ title, children, onExport, onPrint }) => {

    const [currentDate, setCurrentDate] = useState<string>("");

    useEffect(() => {
        setCurrentDate(new Date().toLocaleDateString());
    }, []);

    const handlePrint = () => {
        if (onPrint) onPrint();
        else window.print();
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
                    <p className="text-muted-foreground">Generated on {currentDate}</p>
                </div>
                <div className="flex gap-2">
                    {onExport && (
                        <Button variant="outline" onClick={onExport}>
                            <Download className="mr-2 h-4 w-4" />
                            Export
                        </Button>
                    )}
                    <Button onClick={handlePrint}>
                        <Printer className="mr-2 h-4 w-4" />
                        Print Report
                    </Button>
                </div>
            </div>

            <div className="print-content">
                {children}
            </div>

            <style>{`
                @media print {
                    body * {
                        visibility: hidden;
                    }
                    .print-content, .print-content * {
                        visibility: visible;
                    }
                    .print-content {
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: 100%;
                    }
                }
            `}</style>
        </div>
    );
};
