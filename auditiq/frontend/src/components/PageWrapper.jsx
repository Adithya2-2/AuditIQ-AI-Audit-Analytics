import React from 'react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

export default function PageWrapper({ title, children }) {
    return (
        <div className="min-h-screen bg-auditiq-bg flex">
            <Sidebar />
            <div className="flex-1 flex flex-col ml-[240px]">
                <Topbar title={title} />
                <main className="mt-[56px] p-6 text-auditiq-text h-[calc(100vh-56px)] overflow-y-auto">
                    {children}
                </main>
            </div>
        </div>
    );
}
