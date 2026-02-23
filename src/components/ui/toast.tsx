'use client';
// ============================================================
// Toast Notification
// ============================================================
import { usePortfolio } from '@/lib/portfolio-context';
import { CheckCircle, AlertCircle, X } from 'lucide-react';

export default function Toast() {
    const { toast, theme } = usePortfolio();
    const isDark = theme === 'dark';

    if (!toast) return null;

    return (
        <div className="fixed bottom-20 md:bottom-6 right-6 z-[60] animate-slideUp">
            <div className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl border ${isDark ? 'bg-[#2D3748] border-[#4A5568]' : 'bg-white border-[#E2E8F0]'
                }`}>
                {toast.type === 'success' ? (
                    <CheckCircle size={18} className="text-[#5BCC8A]" />
                ) : (
                    <AlertCircle size={18} className="text-[#FF6B6B]" />
                )}
                <span className="text-sm font-medium">{toast.message}</span>
            </div>
        </div>
    );
}
