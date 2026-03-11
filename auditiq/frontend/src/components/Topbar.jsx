import React from 'react';

export default function Topbar({ title }) {
    return (
        <div className="fixed top-0 left-[240px] right-0 h-[56px] bg-auditiq-sidebar border-b border-auditiq-border flex items-center justify-between px-6 z-10">
            <div className="text-white font-medium text-lg">
                {title}
            </div>
            <div className="flex items-center gap-6">
                <div className="hidden md:flex items-center gap-2 bg-[#1A2534] pl-2 pr-3 py-1.5 rounded-full border border-auditiq-border">
                    <span className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)] animate-pulse" />
                    <span className="text-xs text-green-400 font-medium tracking-wide items-center leading-none mt-0.5 shadow-sm">Live Analysis</span>
                </div>
                <div className="flex items-center gap-3">
                    <div className="flex flex-col items-end">
                        <span className="text-white text-sm leading-tight">Auditor</span>
                        <span className="text-auditiq-muted text-xs">Senior Analyst</span>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-auditiq-teal flex items-center justify-center text-white font-medium text-sm">
                        AU
                    </div>
                </div>
            </div>
        </div>
    );
}
