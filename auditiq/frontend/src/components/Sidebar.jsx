import { NavLink } from 'react-router-dom';
import {
    LayoutDashboard, Upload, BarChart2, Clock,
    Shield, Copy, UserSearch, MessageSquare,
    FileText, Settings
} from 'lucide-react';

const navItems = [
    { icon: LayoutDashboard, label: "Dashboard", route: "/" },
    { icon: Upload, label: "Data Upload", route: "/upload" },
    { icon: BarChart2, label: "Benford Analysis", route: "/benford" },
    { icon: Clock, label: "Temporal Analysis", route: "/temporal" },
    { icon: Shield, label: "Risk Scoring", route: "/risk" },
    { icon: Copy, label: "Duplicate Detect", route: "/duplicates" },
    { icon: UserSearch, label: "Behavioral Profile", route: "/behavioral" },
    { icon: MessageSquare, label: "NL Query", route: "/nlquery" },
    { icon: FileText, label: "Audit Report", route: "/report" }
];

export default function Sidebar() {
    return (
        <div className="fixed top-0 left-0 h-full w-[240px] bg-auditiq-sidebar flex flex-col pt-6 border-r border-auditiq-border z-20">
            {/* Top Section */}
            <div className="px-6 mb-8 flex flex-col items-start gap-1">
                <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-auditiq-teal rounded-sm flex items-center justify-center text-white" />
                    <span className="text-white font-bold text-lg leading-none mt-1">AuditIQ</span>
                </div>
            </div>

            {/* Navigation Links */}
            <nav className="flex-1 flex flex-col gap-1 w-full relative">
                {navItems.map((item) => (
                    <NavLink
                        key={item.route}
                        to={item.route}
                        className={({ isActive }) =>
                            `flex items-center gap-3 py-3 px-6 text-sm transition-colors relative ` +
                            (isActive
                                ? "text-auditiq-teal bg-[rgba(0,194,203,0.08)] border-l-4 border-auditiq-teal"
                                : "text-auditiq-muted border-l-4 border-transparent hover:text-white hover:bg-white/5")
                        }
                    >
                        <item.icon size={18} />
                        {item.label}
                    </NavLink>
                ))}
            </nav>

            {/* Bottom Section */}
            <div className="p-6 border-t border-auditiq-border mt-auto flex items-center justify-between">
                <div>
                    <div className="text-xs text-auditiq-muted mb-1">Dataset</div>
                    <div className="flex items-center gap-2 text-sm text-auditiq-text">
                        <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                        PaySim · 6.3M rows
                    </div>
                </div>
                <button className="text-auditiq-muted hover:text-white transition-colors">
                    <Settings size={20} />
                </button>
            </div>
        </div>
    );
}
