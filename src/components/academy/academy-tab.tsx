'use client';
import { usePortfolio } from '@/lib/portfolio-context';
import { ACADEMY_CONTENT } from '@/lib/academy-content';
import { ModuleCard } from './module-card';
import { LessonView } from './lesson-view';
import { useState, useMemo, useEffect } from 'react';
import { Trophy, Award, Lock, BookOpen } from 'lucide-react';

export default function AcademyTab() {
    const { theme } = usePortfolio();
    const isDark = theme === 'dark';

    const [selectedModuleId, setSelectedModuleId] = useState<string | null>(null);
    const [selectedLessonIndex, setSelectedLessonIndex] = useState<number | null>(null);

    // Load progress from local storage
    const [completedLessons, setCompletedLessons] = useState<string[]>([]);

    useEffect(() => {
        const saved = localStorage.getItem('dividendly_academy_progress');
        if (saved) {
            try {
                setCompletedLessons(JSON.parse(saved));
            } catch (e) {
                console.error('Error loading academy progress', e);
            }
        }
    }, []);

    const handleLessonComplete = (moduleId: string, lessonId: string) => {
        if (!completedLessons.includes(lessonId)) {
            const newCompleted = [...completedLessons, lessonId];
            setCompletedLessons(newCompleted);
            localStorage.setItem('dividendly_academy_progress', JSON.stringify(newCompleted));
        }
    };

    const getModuleProgress = (moduleId: string) => {
        const module = ACADEMY_CONTENT.find(m => m.id === moduleId);
        if (!module) return 0;
        const total = module.lessons.length;
        const completed = module.lessons.filter(l => completedLessons.includes(l.id)).length;
        return (completed / total) * 100;
    };

    const isModuleLocked = (index: number) => {
        if (index === 0) return false;
        const prevModule = ACADEMY_CONTENT[index - 1];
        return getModuleProgress(prevModule.id) < 100;
    };

    const totalProgress = useMemo(() => {
        const totalLessons = ACADEMY_CONTENT.reduce((acc, m) => acc + m.lessons.length, 0);
        const completedCount = completedLessons.length;
        return (completedCount / totalLessons) * 100;
    }, [completedLessons]);

    // View: Specific Lesson
    if (selectedModuleId && selectedLessonIndex !== null) {
        const module = ACADEMY_CONTENT.find(m => m.id === selectedModuleId);
        if (!module) return null;
        const lesson = module.lessons[selectedLessonIndex];

        return (
            <LessonView
                lesson={lesson}
                isCompleted={completedLessons.includes(lesson.id)}
                isDark={isDark}
                onBack={() => {
                    setSelectedLessonIndex(null);
                    setSelectedModuleId(null);
                }}
                onComplete={() => {
                    handleLessonComplete(module.id, lesson.id);
                    if (selectedLessonIndex < module.lessons.length - 1) {
                        setSelectedLessonIndex(selectedLessonIndex + 1);
                    } else {
                        setSelectedLessonIndex(null);
                        setSelectedModuleId(null);
                    }
                }}
            />
        );
    }

    return (
        <div className="animate-fadeIn space-y-8 pb-20">
            {/* Hero Section */}
            <div className={`relative rounded-3xl p-8 overflow-hidden ${isDark ? 'bg-gradient-to-br from-[#2D3748] to-[#1A202C]' : 'bg-gradient-to-br from-[#F7FAFC] to-white shadow-sm border border-[#E2E8F0]'
                }`}>
                <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-[#5BCC8A]/20 to-[#06BCC1]/20 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />

                <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 bg-[#5BCC8A]/20 rounded-lg text-[#5BCC8A]">
                            <BookOpen size={24} />
                        </div>
                        <h2 className="text-2xl font-bold">Academia Dividendly</h2>
                    </div>
                    <p className={`max-w-2xl text-lg ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>
                        Domina el arte de la inversión inteligente. Aprende nuestra filosofía, entiende las métricas y construye tu libertad financiera paso a paso.
                    </p>

                    {/* Overall Progress */}
                    <div className="mt-8 flex items-center gap-6">
                        <div className="flex-1">
                            <div className="flex justify-between text-sm font-medium mb-2">
                                <span className={isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}>Tu Progreso Global</span>
                                <span className="text-[#5BCC8A] font-bold">{Math.round(totalProgress)}%</span>
                            </div>
                            <div className="h-3 rounded-full bg-gray-200/20 overflow-hidden">
                                <div
                                    className="h-full rounded-full bg-gradient-to-r from-[#5BCC8A] to-[#06BCC1] transition-all duration-1000 ease-out"
                                    style={{ width: `${totalProgress}%` }}
                                />
                            </div>
                        </div>
                        <div className="hidden sm:flex items-center gap-3">
                            <div className={`p-3 rounded-xl flex items-center gap-2 ${totalProgress >= 33
                                ? 'bg-[#5BCC8A]/20 text-[#5BCC8A]'
                                : isDark ? 'bg-[#2D3748] text-[#4A5568]' : 'bg-gray-100 text-gray-400'
                                }`}>
                                <Trophy size={20} />
                                <span className="text-xs font-bold">Novato</span>
                            </div>
                            <div className={`p-3 rounded-xl flex items-center gap-2 ${totalProgress >= 66
                                ? 'bg-[#06BCC1]/20 text-[#06BCC1]'
                                : isDark ? 'bg-[#2D3748] text-[#4A5568]' : 'bg-gray-100 text-gray-400'
                                }`}>
                                <Award size={20} />
                                <span className="text-xs font-bold">Inversor</span>
                            </div>
                            <div className={`p-3 rounded-xl flex items-center gap-2 ${totalProgress === 100
                                ? 'bg-[#A78BFA]/20 text-[#A78BFA]'
                                : isDark ? 'bg-[#2D3748] text-[#4A5568]' : 'bg-gray-100 text-gray-400'
                                }`}>
                                <Trophy size={20} />
                                <span className="text-xs font-bold">Maestro</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modules Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {ACADEMY_CONTENT.map((module, index) => (
                    <ModuleCard
                        key={module.id}
                        module={module}
                        progress={getModuleProgress(module.id)}
                        isLocked={isModuleLocked(index)}
                        isDark={isDark}
                        onStart={() => {
                            setSelectedModuleId(module.id);
                            // Find first uncompleted lesson or start at 0
                            const firstUncompleted = module.lessons.findIndex(l => !completedLessons.includes(l.id));
                            setSelectedLessonIndex(firstUncompleted === -1 ? 0 : firstUncompleted);
                        }}
                    />
                ))}
            </div>
        </div>
    );
}
