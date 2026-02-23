'use client';
import { AcademyLesson } from '@/lib/academy-content';
import { Button } from '@/components/ui/button';
import { ArrowRight, CheckCircle2, Trophy, ArrowLeft, Lightbulb } from 'lucide-react';
import { useState } from 'react';
import ReactMarkdown from 'react-markdown';

interface LessonViewProps {
    lesson: AcademyLesson;
    onComplete: () => void;
    onBack: () => void;
    isCompleted?: boolean;
    isDark: boolean;
}

export function LessonView({ lesson, onComplete, onBack, isCompleted = false, isDark }: LessonViewProps) {
    const [quizSelected, setQuizSelected] = useState<number | null>(null);
    const [quizSubmitted, setQuizSubmitted] = useState(false);
    const [showCelebration, setShowCelebration] = useState(false);

    const handleQuizSubmit = () => {
        if (quizSelected === null) return;
        setQuizSubmitted(true);
        if (quizSelected === lesson.quiz?.correctIndex) {
            setShowCelebration(true);
        }
    };

    const handleContinue = () => {
        onComplete();
    };

    const isQuizCorrect = quizSelected === lesson.quiz?.correctIndex;

    return (
        <div className="animate-fadeIn max-w-2xl mx-auto">
            {/* Header */}
            <div className="flex items-center gap-4 mb-6">
                <button
                    onClick={onBack}
                    className={`p-2 rounded-full transition-colors ${isDark ? 'hover:bg-[#2D3748] text-[#A0AEC0]' : 'hover:bg-[#E2E8F0] text-[#718096]'
                        }`}
                >
                    <ArrowLeft size={24} />
                </button>
                <div>
                    <h2 className="text-xl font-bold">{lesson.title}</h2>
                    <p className={`text-sm ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>{lesson.duration} de lectura</p>
                </div>
            </div>

            {/* Content Card */}
            <div className={`p-6 rounded-2xl border mb-6 ${isDark ? 'bg-[#2D3748] border-[#4A5568]' : 'bg-white border-[#E2E8F0] shadow-sm'
                }`}>
                <div className={`prose max-w-none ${isDark ? 'prose-invert' : ''}`}>
                    <ReactMarkdown
                        components={{
                            h3: ({ node, ...props }) => <h3 className={`text-lg font-bold mb-4 flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`} {...props} />,
                            p: ({ node, ...props }) => <p className={`mb-4 leading-relaxed ${isDark ? 'text-[#CBD5E0]' : 'text-[#4A5568]'}`} {...props} />,
                            ul: ({ node, ...props }) => <ul className="list-disc pl-5 mb-4 space-y-2" {...props} />,
                            li: ({ node, ...props }) => <li className={`${isDark ? 'text-[#CBD5E0]' : 'text-[#4A5568]'}`} {...props} />,
                            blockquote: ({ node, ...props }) => (
                                <blockquote className={`border-l-4 pl-4 italic my-4 ${isDark ? 'border-[#4A5568] text-[#A0AEC0]' : 'border-[#CBD5E0] text-[#718096]'
                                    }`} {...props} />
                            ),
                            strong: ({ node, ...props }) => <strong className="text-[#5BCC8A] font-bold" {...props} />,
                        }}
                    >
                        {lesson.content}
                    </ReactMarkdown>
                </div>
            </div>

            {/* Quiz Section (if exists) */}
            {lesson.quiz && (
                <div className={`p-6 rounded-2xl border mb-6 transition-colors ${isDark ? 'bg-[#2D3748] border-[#4A5568]' : 'bg-white border-[#E2E8F0] shadow-sm'
                    }`}>
                    <h3 className="font-bold flex items-center gap-2 mb-4">
                        <Lightbulb className="text-[#F6AD55]" size={20} />
                        Pregunta Rápida
                    </h3>
                    <p className={`mb-4 ${isDark ? 'text-[#CBD5E0]' : 'text-[#4A5568]'}`}>{lesson.quiz.question}</p>

                    <div className="space-y-3">
                        {lesson.quiz.options.map((option, idx) => (
                            <button
                                key={idx}
                                onClick={() => !quizSubmitted && setQuizSelected(idx)}
                                disabled={quizSubmitted}
                                className={`w-full text-left p-4 rounded-xl border transition-all ${quizSubmitted
                                    ? idx === lesson.quiz?.correctIndex
                                        ? 'bg-[#5BCC8A]/20 border-[#5BCC8A] text-[#5BCC8A]'
                                        : idx === quizSelected
                                            ? 'bg-[#FF6B6B]/20 border-[#FF6B6B] text-[#FF6B6B]'
                                            : isDark ? 'border-[#4A5568] opacity-50' : 'border-[#E2E8F0] opacity-50'
                                    : quizSelected === idx
                                        ? 'bg-[#5BCC8A]/10 border-[#5BCC8A] ring-1 ring-[#5BCC8A]'
                                        : isDark
                                            ? 'border-[#4A5568] hover:bg-[#4A5568]/50'
                                            : 'border-[#E2E8F0] hover:bg-[#F7FAFC]'
                                    }`}
                            >
                                <div className="flex items-center justify-between">
                                    <span>{option}</span>
                                    {quizSubmitted && idx === lesson.quiz?.correctIndex && (
                                        <CheckCircle2 size={20} />
                                    )}
                                </div>
                            </button>
                        ))}
                    </div>

                    {!quizSubmitted ? (
                        <Button
                            onClick={handleQuizSubmit}
                            disabled={quizSelected === null}
                            className="mt-6 w-full bg-[#5BCC8A] hover:bg-[#48BB78] text-white"
                        >
                            Comprobar Respuesta
                        </Button>
                    ) : (
                        <div className={`mt-4 p-4 rounded-xl ${isQuizCorrect
                            ? 'bg-[#5BCC8A]/10 text-[#5BCC8A]'
                            : 'bg-[#FF6B6B]/10 text-[#FF6B6B]'
                            }`}>
                            <p className="font-bold mb-1">
                                {isQuizCorrect ? '¡Correcto!' : 'Incorrecto'}
                            </p>
                            <p className="text-sm opacity-90">{lesson.quiz.explanation}</p>
                        </div>
                    )}
                </div>
            )}

            {/* Action Bar */}
            <div className="flex justify-end pt-4 pb-20">
                {(!lesson.quiz || (quizSubmitted && isQuizCorrect)) ? (
                    <Button
                        onClick={handleContinue}
                        className="bg-[#5BCC8A] hover:bg-[#48BB78] text-white gap-2 px-8 h-12 text-lg shadow-lg hover:shadow-xl transition-all"
                    >
                        {isCompleted ? 'Volver al Menú' : 'Completar Lección'}
                        <ArrowRight size={20} />
                    </Button>
                ) : (
                    <div className="text-center w-full text-sm opacity-60 italic">Responde correctamente para continuar</div>
                )}
            </div>
        </div>
    );
}
