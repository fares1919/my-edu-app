import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useProfilesStore } from '../stores/profiles.store';
import { useSessionStore } from '../stores/session.store';
import type { Question } from '../types/question';
import type { Quiz } from '../types/quiz';
import { quizRepo } from '../services/db/repositories/quizzes.repo';
import { questionRepo } from '../services/db/repositories/questions.repo';

export function ChildQuizTakingPage() {
  const { quizId } = useParams<{ quizId: string }>();
  const navigate = useNavigate();
  const activeProfile = useProfilesStore((s) => s.activeProfile);
  const {
    startQuiz,
    submitAnswer,
    getCurrentQuestion,
    getCurrentChoices,
    engine,
    isRunning,
    finishAndSave,
    reset,
  } = useSessionStore();

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState(30);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const questionStartRef = useRef(Date.now());
  const [showResult, setShowResult] = useState(false);
  const [finalScore, setFinalScore] = useState(0);
  const [sessionId, setSessionId] = useState<string | null>(null);

  // Charger le quiz
  useEffect(() => {
    async function load() {
      if (!quizId || !activeProfile) return;
      try {
        const q = await quizRepo.getById(quizId);
        if (!q) { navigate('/child-dashboard'); return; }
        setQuiz(q);

        const all = await questionRepo.getAll();
        const qs = all.filter(q => q.quizId === quizId).sort((a, b) => a.order - b.order);
        if (qs.length === 0) { navigate('/child-dashboard'); return; }
        setQuestions(qs);

        startQuiz(q, qs, activeProfile.id);
        setLoading(false);
        questionStartRef.current = Date.now();
        setTimeLeft(q.defaultDuration || 30);
      } catch (err) {
        console.error(err);
        navigate('/child-dashboard');
      }
    }
    load();
    return () => { reset(); if (timerRef.current) clearInterval(timerRef.current); };
  }, [quizId, activeProfile]);

  // Timer
  useEffect(() => {
    if (loading || !engine || showResult) return;
    const duration = quiz?.defaultDuration || 30;
    setTimeLeft(duration);
    questionStartRef.current = Date.now();

    timerRef.current = setInterval(() => {
      const elapsed = Math.floor((Date.now() - questionStartRef.current) / 1000);
      const remaining = duration - elapsed;
      setTimeLeft(Math.max(0, remaining));

      if (remaining <= 0) {
        if (timerRef.current) clearInterval(timerRef.current);
        // Timeout - move on
        const timeSpent = duration;
        submitAnswer(undefined, timeSpent);
      }
    }, 200);

    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [engine?.currentQuestionIndex, loading]);

  const handleChoice = (choice: string) => {
    if (selectedChoice || !engine || engine.isFinished) return;
    if (timerRef.current) clearInterval(timerRef.current);
    setSelectedChoice(choice);
    const timeSpent = Math.floor((Date.now() - questionStartRef.current) / 1000);
    submitAnswer(choice, timeSpent);

    // Auto-advance
    setTimeout(() => {
      setSelectedChoice(null);
    }, 800);
  };

  // Détecter la fin
  useEffect(() => {
    if (engine?.isFinished && engine.answers.length === engine.session.totalQuestions) {
      handleFinish();
    }
  }, [engine?.isFinished, engine?.answers.length]);

  const handleFinish = async () => {
    setShowResult(true);
    try {
      const session = await finishAndSave();
      if (session) {
        setFinalScore(session.score);
        setSessionId(session.id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading || !engine) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <div style={{ width: '40px', height: '40px', border: '3px solid var(--accent-primary)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      </div>
    );
  }

  if (showResult) {
    return (
      <div style={{ maxWidth: '500px', margin: '0 auto', textAlign: 'center', paddingTop: '40px' }}>
        <div style={{ fontSize: '4rem', marginBottom: '16px' }}>🎉</div>
        <h1 style={{ fontSize: '1.5rem', color: 'var(--text-primary)', margin: '0 0 8px 0' }}>أحسنت يا {activeProfile?.name}! 👏</h1>
        <div className="card" style={{ padding: '30px', marginBottom: '20px' }}>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>درجتك</div>
          <div style={{
            fontSize: '4rem',
            fontWeight: 800,
            color: finalScore >= 75 ? 'var(--success-text)' : finalScore >= 50 ? 'var(--warning-text)' : 'var(--error-text)',
          }}>
            {finalScore}%
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '12px' }}>
            {finalScore >= 90 ? 'ممتاز! استمر كذلك 🏆' :
             finalScore >= 75 ? 'جيد جداً! عمل رائع ⭐' :
             finalScore >= 50 ? 'حسن، لكن يمكنك التحسن 💪' :
             'تحتاج إلى المزيد من التدريب، لا تستسلم! 📚'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button onClick={() => navigate('/child-dashboard')} className="btn btn-primary">
            🏠 العودة للوحة التحكم
          </button>
          {sessionId && (
            <button onClick={() => navigate(`/review/${sessionId}`)} className="btn btn-ghost">
              📖 مراجعة الإجابات
            </button>
          )}
          <button onClick={() => navigate('/exams')} className="btn btn-ghost">
            📝 المزيد من الاختبارات
          </button>
        </div>
      </div>
    );
  }

  const question = getCurrentQuestion();
  const choices = getCurrentChoices();
  const answeredCount = engine.answers.length;
  const totalCount = engine.session.totalQuestions;
  const progress = totalCount > 0 ? (answeredCount / totalCount) * 100 : 0;

  return (
    <div style={{ maxWidth: '500px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* En-tête enfant */}
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '2rem' }}>{activeProfile?.avatar || '👶'}</div>
        <h2 style={{ fontSize: '1rem', color: 'var(--text-primary)', margin: '4px 0' }}>{activeProfile?.name}</h2>
      </div>

      {/* Progression */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          سؤال {answeredCount + 1} من {totalCount}
        </div>
        <div style={{
          fontSize: '0.85rem',
          fontWeight: 600,
          color: timeLeft <= 5 ? 'var(--error-text)' : 'var(--text-tertiary)',
          transition: 'color 0.3s',
        }}>
          ⏱ {timeLeft} ثانية
        </div>
      </div>

      <div style={{ width: '100%', height: '8px', background: 'var(--surface-card)', borderRadius: '999px', overflow: 'hidden' }}>
        <div style={{
          width: `${progress}%`,
          height: '100%',
          background: 'var(--accent-primary)',
          borderRadius: '999px',
          transition: 'width 0.3s ease',
        }} />
      </div>

      {/* Question */}
      {question && (
        <div className="card" style={{
          padding: '28px 20px',
          borderRadius: 'var(--radius-lg)',
          background: 'var(--surface-card)',
        }}>
          <h2 style={{
            fontSize: '1.2rem',
            fontWeight: 600,
            color: 'var(--text-primary)',
            lineHeight: 1.8,
            margin: '0 0 20px 0',
            textAlign: 'center',
          }}>
            {question.text}
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {choices?.map((choice, idx) => {
              const isSelected = selectedChoice === choice.text;
              const showCorrect = selectedChoice && choice.text === question.correctAnswer;
              const showWrong = selectedChoice && isSelected && choice.text !== question.correctAnswer;
              return (
                <button
                  key={idx}
                  onClick={() => handleChoice(choice.text)}
                  disabled={!!selectedChoice}
                  style={{
                    padding: '16px 20px',
                    borderRadius: 'var(--radius-md)',
                    border: `2px solid ${
                      showCorrect ? 'var(--success-border)' :
                      showWrong ? 'var(--error-border)' :
                      'var(--border-default)'
                    }`,
                    background: showCorrect ? 'var(--success-bg)' :
                                showWrong ? 'var(--error-bg)' :
                                'var(--surface-page)',
                    color: showCorrect ? 'var(--success-text)' :
                           showWrong ? 'var(--error-text)' :
                           'var(--text-primary)',
                    fontSize: '1rem',
                    fontWeight: 500,
                    cursor: selectedChoice ? 'default' : 'pointer',
                    transition: 'all 0.2s',
                    textAlign: 'right',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    fontFamily: 'inherit',
                  }}
                >
                  <span style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: isSelected ? 'var(--accent-primary)' : 'var(--surface-card)',
                    color: isSelected ? '#fff' : 'var(--text-secondary)',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    flexShrink: 0,
                  }}>
                    {['أ', 'ب', 'ج', 'د'][idx]}
                  </span>
                  {choice.text}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {!question && !showResult && (
        <div style={{ textAlign: 'center', padding: '20px' }}>
          <p style={{ color: 'var(--text-secondary)' }}>جاري تحميل السؤال التالي...</p>
        </div>
      )}
    </div>
  );
}
