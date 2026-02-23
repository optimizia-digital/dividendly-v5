'use client';
import { AcademyModule, AcademyLesson } from '@/lib/academy-content';
import { Lock, CheckCircle2, PlayCircle, Clock } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

interface ModuleCardProps {
    module: AcademyModule;
    progress: number; // 0 to 100
    isLocked: boolean;
    isDark: boolean;
    onStart: () => void;
}

export function ModuleCard({ module, progress, isLocked, isDark, onStart }: ModuleCardProps) {
    const Icon = module.icon;
    const isCompleted = progress === 100;

    return (
        <div
            className={`relative overflow-hidden rounded-2xl border transition-all duration-300 ${isLocked
                    ? isDark ? 'bg-[#2D3748]/50 border-[#4A5568] opacity-70' : 'bg-gray-100 border-gray-200 opacity-70'
                    : isDark
                        ? 'bg-[#2D3748] border-[#4A5568] hover:border-[#5BCC8A]/50 hover:shadow-lg hover:shadow-[#5BCC8A]/5'
                        : 'bg-white border-[#E2E8F0] hover:border-[#5BCC8A]/50 hover:shadow-lg hover:shadow-[#5BCC8A]/5'
                }`}
        >
            {/* Status Badge */}
            <div className="absolute top-4 right-4 z-10">
                {isLocked ? (
                    <div className={`p-2 rounded-full ${isDark ? 'bg-[#1A202C] text-[#A0AEC0]' : 'bg-gray-200 text-gray-500'}`}>
                        <Lock size={16} />
                    </div>
                ) : isCompleted ? (
                    <div className="p-2 rounded-full bg-[#5BCC8A] text-white shadow-lg shadow-[#5BCC8A]/20">
                        <CheckCircle2 size={16} />
                    </div>
                ) : (
                    <div className="p-2 rounded-full bg-[#06BCC1] text-white shadow-lg shadow-[#06BCC1]/20 animate-pulse">
                        <PlayCircle size={16} />
                    </div>
                )}
            </div>

            <div className="p-6">
                {/* Header */}
                <div className="flex items-start gap-4 mb-4">
                    <div className={`p-3 rounded-xl ${isLocked
                            ? isDark ? 'bg-[#1A202C] text-[#A0AEC0]' : 'bg-gray-200 text-gray-500'
                            : 'bg-gradient-to-br from-[#5BCC8A]/20 to-[#06BCC1]/20 text-[#5BCC8A]'
                        }`}>
                        <Icon size={24} />
                    </div>
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <span className={`text-xs font-bold uppercase tracking-wider ${isLocked ? 'text-gray-500' : 'text-[#06BCC1]'
                                }`}>
                                {module.level}
                            </span>
                            <span className={`text-xs ${isDark ? 'text-[#A0AEC0]' : 'text-gray-400'}`}>
                                • {module.lessons.length} Lecciones
                            </span>
                        </div>
                        <h3 className={`font-bold text-lg mb-1 ${isLocked ? 'text-gray-500' : ''}`}>
                            {module.title}
                        </h3>
                        <p className={`text-sm line-clamp-2 ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>
                            {module.description}
                        </p>
                    </div>
                </div>

                {/* Progress */}
                <div className="space-y-2">
                    <div className="flex justify-between text-xs font-medium">
                        <span className={isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}>
                            {isCompleted ? 'Completado' : isLocked ? 'Bloqueado' : `${Math.round(progress)}% Completado`}
                        </span>
                        {!isLocked && (
                            <span className="text-[#5BCC8A]">
                                {module.lessons.reduce((acc, l) => acc + parseInt(l.duration), 0)} min total
                            </span>
                        )}
                    </div>
                    <div className="h-2 rounded-full overflow-hidden bg-gray-200/20">
                        <div
                            className={`h-full rounded-full transition-all duration-500 ${isLocked ? 'bg-gray-400' : 'bg-gradient-to-r from-[#5BCC8A] to-[#06BCC1]'
                                }`}
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                </div>

                {/* Lessons List Preview */}
                {!isLocked && (
                    <div className={`mt-6 pt-4 border-t space-y-3 ${isDark ? 'border-[#4A5568]' : 'border-[#E2E8F0]'}`}>
                        {module.lessons.slice(0, 2).map((lesson, idx) => (
                            <div key={lesson.id} className="flex items-center gap-3 text-sm opacity-80">
                                {progress >= ((idx + 1) / module.lessons.length) * 100 ? (
                                    <CheckCircle2 size={14} className="text-[#5BCC8A]" />
                                ) : (
                                    <div className="w-3.5 h-3.5 rounded-full border-2 border-gray-400/50" />
                                )}
                                <span className="truncate">{lesson.title}</span>
                                <span className="ml-auto text-xs opacity-60 flex items-center gap-1">
                                    <Clock size={10} /> {lesson.duration}
                                </span>
                            </div>
                        ))}
                        {module.lessons.length > 2 && (
                            <p className="text-xs text-center opacity-50 pt-1">
                                +{module.lessons.length - 2} lecciones más...
                            </p>
                        )}
                    </div>
                )}

                {/* Action Button */}
                <button
                    onClick={onStart}
                    disabled={isLocked}
                    className={`w-full mt-6 py-3 rounded-xl font-bold text-sm transition-all ${isLocked
                            ? 'bg-transparent text-gray-500 cursor-not-allowed'
                            : isCompleted
                                ? 'bg-[#5BCC8A]/10 text-[#5BCC8A] hover:bg-[#5BCC8A]/20'
                                : 'bg-gradient-to-r from-[#5BCC8A] to-[#06BCC1] text-white shadow-lg hover:shadow-xl hover:scale-[1.02]'
                        }`}
                >
                    {isLocked ? 'Completa el nivel anterior' : isCompleted ? 'Repasar Módulo' : progress > 0 ? 'Continuar' : 'Empezar Módulo'}
                </button>
            </div>
        </div>
    );
}
