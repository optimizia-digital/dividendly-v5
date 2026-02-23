'use client';
// ============================================================
// Mobile Bottom Navigation
// ============================================================
import { usePortfolio } from '@/lib/portfolio-context';
import { Briefcase, Trophy, BarChart3, Calculator, GraduationCap } from 'lucide-react';

const tabs = [
    { id: 'portfolio', label: 'Cartera', icon: Briefcase },
    { id: 'top', label: 'Top', icon: Trophy },
    { id: 'results', label: 'Resultado', icon: BarChart3 },
    { id: 'simulator', label: 'Simulador', icon: Calculator },
    { id: 'academy', label: 'Academy', icon: GraduationCap },
];

export default function MobileNav() {
    const { activeTab, setActiveTab, theme } = usePortfolio();
    const isDark = theme === 'dark';

    return (
        <nav className={`fixed bottom-0 left-0 right-0 z-50 border-t md:hidden backdrop-blur-xl ${isDark
            ? 'bg-[#2D3748]/95 border-[#4A5568]'
            : 'bg-white/95 border-[#E2E8F0]'
            }`}>
            <div className="flex justify-around items-center py-2 px-2 safe-area-bottom">
                {tabs.map(tab => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex flex-col items-center gap-1 py-1 px-3 rounded-lg transition-all duration-200 ${isActive
                                ? 'text-[#5BCC8A]'
                                : isDark
                                    ? 'text-[#A0AEC0] hover:text-white'
                                    : 'text-[#718096] hover:text-[#1A202C]'
                                }`}
                        >
                            <div className={`p-1.5 rounded-lg transition-all ${isActive ? 'bg-[#5BCC8A]/15' : ''
                                }`}>
                                <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
                            </div>
                            <span className="text-[10px] font-medium">{tab.label}</span>
                        </button>
                    );
                })}
            </div>
        </nav>
    );
}
