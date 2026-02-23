'use client';
// ============================================================
// Dividendly - Main Application Page
// ============================================================
import { usePortfolio } from '@/lib/portfolio-context';
import Header from '@/components/layout/header';
import MobileNav from '@/components/layout/mobile-nav';
import PortfolioTab from '@/components/portfolio/portfolio-tab';
import TopInvestmentsTab from '@/components/top-investments/top-investments-tab';
import RealResultsTab from '@/components/real-results/real-results-tab';
import SimulatorTab from '@/components/simulator/simulator-tab';
import AcademyTab from '@/components/academy/academy-tab';
import StockAnalysisDialog from '@/components/analysis/stock-analysis-dialog';
import Toast from '@/components/ui/toast';
import { Briefcase, Trophy, BarChart3, Calculator, GraduationCap } from 'lucide-react';

const tabs = [
  { id: 'portfolio', label: 'Mi Cartera', icon: Briefcase },
  { id: 'top', label: 'Top Inversiones', icon: Trophy },
  { id: 'results', label: 'Resultado Real', icon: BarChart3 },
  { id: 'simulator', label: 'Simulador', icon: Calculator },
  { id: 'academy', label: 'Academy', icon: GraduationCap },
];

export default function Home() {
  const { activeTab, setActiveTab, theme } = usePortfolio();
  const isDark = theme === 'dark';

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'portfolio': return <PortfolioTab />;
      case 'top': return <TopInvestmentsTab />;
      case 'results': return <RealResultsTab />;
      case 'simulator': return <SimulatorTab />;
      case 'academy': return <AcademyTab />;
      default: return <PortfolioTab />;
    }
  };

  return (
    <div className={`min-h-screen transition-colors ${isDark ? 'bg-[#1A202C] text-[#E2E8F0]' : 'bg-[#F7FAFC] text-[#1A202C]'
      }`}>
      <Header />

      {/* Desktop Tab Navigation */}
      <nav className={`hidden md:block border-b sticky top-[57px] z-40 backdrop-blur-xl ${isDark ? 'bg-[#1A202C]/95 border-[#4A5568]' : 'bg-[#F7FAFC]/95 border-[#E2E8F0]'
        }`}>
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex gap-1">
            {tabs.map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative flex items-center gap-2 px-5 py-3.5 text-sm font-medium transition-all ${isActive
                    ? 'text-[#5BCC8A]'
                    : isDark
                      ? 'text-[#A0AEC0] hover:text-white'
                      : 'text-[#718096] hover:text-[#1A202C]'
                    }`}
                >
                  <Icon size={16} />
                  {tab.label}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#5BCC8A] to-[#06BCC1] rounded-full" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 pb-24 md:pb-6">
        {renderActiveTab()}
      </main>

      {/* Mobile Navigation */}
      <MobileNav />

      {/* Global Components */}
      <StockAnalysisDialog />
      <Toast />
    </div>
  );
}
