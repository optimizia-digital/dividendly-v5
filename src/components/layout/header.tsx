'use client';
// ============================================================
// Header Component
// ============================================================
import { usePortfolio } from '@/lib/portfolio-context';
import { Sun, Moon, User, LogOut, ChevronDown, BookOpen, Instagram } from 'lucide-react';
import { useState } from 'react';
import HowToStartDialog from '../onboarding/how-to-start-dialog';

export default function Header() {
    const { theme, toggleTheme, setActiveTab, user } = usePortfolio();
    const [showMenu, setShowMenu] = useState(false);
    const [showStartDialog, setShowStartDialog] = useState(false);
    const isDark = theme === 'dark';

    const handleGoToAcademy = () => {
        setActiveTab('academy');
        setShowStartDialog(false);
    };

    // Get user details or fallbacks
    const userName = user?.user_metadata?.full_name || 'Usuario';
    const userEmail = user?.email || '';
    const userAvatar = user?.user_metadata?.avatar_url;
    const userInitials = userName.slice(0, 2).toUpperCase();

    return (
        <header className={`sticky top-0 z-50 border-b backdrop-blur-xl transition-colors ${isDark
            ? 'bg-[#2D3748]/80 border-[#4A5568]'
            : 'bg-white/80 border-[#E2E8F0]'
            }`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex justify-between items-center">
                {/* Logo */}
                <div className="flex items-center gap-2">
                    <img
                        src="https://i.postimg.cc/nrDZvy9Q/1930x540.png"
                        alt="Dividendly Logo"
                        className="h-8 w-auto object-contain"
                    />
                </div>

                {/* Right side */}
                <div className="flex items-center gap-3">
                    {/* Socials */}
                    <a
                        href="https://www.instagram.com/dividendly.es/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`p-2 rounded-lg transition-all hover:scale-110 ${isDark
                            ? 'text-white hover:bg-white/10'
                            : 'text-gray-900 hover:bg-gray-100'
                            }`}
                        title="Síguenos en Instagram"
                    >
                        <Instagram size={20} />
                    </a>

                    {/* How to start button */}
                    <button
                        onClick={() => setShowStartDialog(true)}
                        className={`hidden md:flex items-center gap-2 px-3 py-2 rounded-lg transition-colors font-medium text-sm ${isDark
                            ? 'bg-[#5BCC8A]/10 text-[#5BCC8A] hover:bg-[#5BCC8A]/20'
                            : 'bg-[#5BCC8A]/10 text-[#5BCC8A] hover:bg-[#5BCC8A]/20'
                            }`}
                    >
                        <BookOpen size={16} />
                        Cómo empezar
                    </button>

                    {/* Theme toggle */}
                    <button
                        onClick={toggleTheme}
                        className={`p-2 rounded-lg transition-all hover:scale-110 ${isDark
                            ? 'text-[#A0AEC0] hover:text-white hover:bg-[#4A5568]'
                            : 'text-[#718096] hover:text-[#1A202C] hover:bg-[#E2E8F0]'
                            }`}
                        title={isDark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
                    >
                        {isDark ? <Sun size={20} /> : <Moon size={20} />}
                    </button>

                    {/* User menu */}
                    <div className="relative">
                        <button
                            onClick={() => setShowMenu(!showMenu)}
                            className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${isDark
                                ? 'hover:bg-[#4A5568] text-[#A0AEC0]'
                                : 'hover:bg-[#E2E8F0] text-[#718096]'
                                }`}
                        >
                            {userAvatar ? (
                                <img
                                    src={userAvatar}
                                    alt={userName}
                                    className="w-8 h-8 rounded-full object-cover border-2 border-[#5BCC8A]"
                                />
                            ) : (
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#5BCC8A] to-[#06BCC1] flex items-center justify-center text-white font-medium text-xs">
                                    {userInitials}
                                </div>
                            )}
                            <span className="hidden sm:block text-sm font-medium">{userName}</span>
                            <ChevronDown size={14} className="hidden sm:block" />
                        </button>

                        {showMenu && (
                            <>
                                <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
                                <div className={`absolute right-0 top-full mt-2 w-56 rounded-xl shadow-2xl border z-50 animate-fadeIn ${isDark
                                    ? 'bg-[#2D3748] border-[#4A5568]'
                                    : 'bg-white border-[#E2E8F0]'
                                    }`}>
                                    <div className={`px-4 py-3 border-b ${isDark ? 'border-[#4A5568]' : 'border-[#E2E8F0]'}`}>
                                        <p className="text-sm font-semibold truncate">{userName}</p>
                                        <p className={`text-xs truncate ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>{userEmail}</p>
                                    </div>
                                    <div className="p-2">
                                        <button
                                            onClick={() => { setShowStartDialog(true); setShowMenu(false); }}
                                            className={`md:hidden w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${isDark ? 'hover:bg-[#4A5568]' : 'hover:bg-[#F7FAFC]'
                                                }`}
                                        >
                                            <BookOpen size={16} />
                                            Cómo empezar
                                        </button>
                                        <button className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${isDark ? 'hover:bg-[#4A5568]' : 'hover:bg-[#F7FAFC]'
                                            }`}>
                                            <LogOut size={16} />
                                            Cerrar sesión
                                        </button>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>

            <HowToStartDialog
                open={showStartDialog}
                onClose={() => setShowStartDialog(false)}
                onGoToAcademy={handleGoToAcademy}
            />
        </header>
    );
}
