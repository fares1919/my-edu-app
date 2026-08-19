import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { sessionRepo } from '../services/db/repositories/sessions.repo';
import { quizRepo } from '../services/db/repositories/quizzes.repo';
import { getAnswersBySessionId } from '../services/db/repositories/answers.repo';
import type { QuizSession, SessionAnswer } from '../types/session';
import type { Quiz } from '../types/quiz';
import { ROUTES } from '../constants/routes';
import { formatDuration } from '../utils/formatters';
import { ScoreCircle } from '../components/ui/ScoreCircle';
import {
  Trophy,
  Star,
  Check,
  X,
  Clock,
  BookOpen,
  Award,
  TrendingUp,
  Target,
  CheckCircle,
  XCircle,
  BarChart3,
  ArrowLeft,
  RefreshCw,
} from '../components/ui/Icons';

/* ──────────────────────────────────────────────
   Confetti particles (lightweight, CSS-only)
   ────────────────────────────────────────────── */
function ConfettiBurst() {
  const particles = useMemo(() => {
    const colors = ['#DB3B3B', '#E8860A', '#1FA65C', '#2A72E6', '#FFC24D', '#7AACFF', '#6FD199'];
    return Array.from({ length: 40 }, (_, i) => ({
      id: i,
      color: colors[i % colors.length],
      left: Math.random() * 100,
      delay: Math.random() * 0.8,
      duration: 2 + Math.random() * 2,
      size: 4 + Math.random() * 8,
      drift: Math.random() > 0.5 ? 'confettiDrift' : 'confettiFall',
    }));
  }, []);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 1000,
        overflow: 'hidden',
      }}
      aria-hidden="true"
    >
      {particles.map((p) => (
        <div
          key={p.id}
          style={{
            position: 'absolute',
            left: `${p.left}%`,
            top: '-10px',
            width: p.size,
            height: p.size * 1.4,
            borderRadius: '2px',
            backgroundColor: p.color,
            animation: `${p.drift} ${p.duration}s ease-out ${p.delay}s both`,
            transform: `rotate(${p.id * 37}deg)`,
            opacity: 0.9,
          }}
        />
      ))}
    </div>
  );
}

/* ──────────────────────────────────────────────
   Performance timeline dots
   ────────────────────────────────────────────── */
function PerformanceTimeline({ answers }: { answers: SessionAnswer[] }) {
  if (answers.length === 0) return null;

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', justifyContent: 'center' }}>
      {answers.map((a, idx) => (
        <div
          key={a.id}
          title={`السؤال ${idx + 1}: ${a.isCorrect ? 'صحيح' : 'خطأ'}`}
          style={{
            width: 16,
            height: 16,
            borderRadius: '50%',
            backgroundColor: a.isCorrect
              ? 'var(--accent-success, #1FA65C)'
              : 'var(--accent-error, #DB3B3B)',
            boxShadow: a.isCorrect
              ? '0 0 4px rgba(31,166,92,0.4)'
              : '0 0 4px rgba(219,59,59,0.4)',
            animation: `scaleIn 0.3s ease-out ${0.05 * idx}s both`,
            transition: 'transform 0.2s ease',
            cursor: 'pointer',
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLDivElement).style.transform = 'scale(1.4)';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLDivElement).style.transform = 'scale(1)';
          }}
        />
      ))}
    </div>
  );
}

/* ──────────────────────────────────────────────
   Modern Stat Card (icon + value + label)
   ────────────────────────────────────────────── */
interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  color?: string;
  delay?: number;
}

function StatCard({ icon, label, value, color, delay = 0 }: StatCardProps) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '14px',
        padding: '14px 16px',
        borderRadius: 'var(--radius-xl, 16px)',
        background: 'var(--surface-card)',
        border: '1px solid var(--border-light, #EEF0F4)',
        transition: 'transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease',
        animation: `slideUp 0.4s ease-out ${delay}s both`,
        cursor: 'default',
      }}
      onMouseEnter={(e) => {
        const el = e.currentTarget as HTMLDivElement;
        el.style.transform = 'translateY(-2px)';
        el.style.boxShadow = 'var(--shadow-elevated, 0 8px 24px rgba(0,0,0,0.08))';
        el.style.borderColor = 'var(--accent-primary)';
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget as HTMLDivElement;
        el.style.transform = '';
        el.style.boxShadow = '';
        el.style.borderColor = '';
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 42,
          height: 42,
          borderRadius: 'var(--radius-lg, 12px)',
          background: color
            ? `${color}18`
            : 'var(--accent-primary-bg, rgba(42,114,230,0.1))',
          color: color || 'var(--accent-primary)',
          flexShrink: 0,
        }}
      >
        {icon}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <span
          style={{
            fontSize: '0.75rem',
            fontWeight: 500,
            color: 'var(--text-tertiary, #8E96A3)',
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
            marginBottom: 2,
          }}
        >
          {label}
        </span>
        <span
          style={{
            fontSize: '1rem',
            fontWeight: 700,
            color: 'var(--text-primary, #161A20)',
            lineHeight: 1.2,
          }}
        >
          {value}
        </span>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════
   RESULT PAGE
   ══════════════════════════════════════════════ */
export function ResultPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();
  const [session, setSession] = useState<QuizSession | null>(null);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [answers, setAnswers] = useState<SessionAnswer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!sessionId) return;
      try {
        const s = await sessionRepo.getById(sessionId);
        if (!s) { navigate('/'); return; }
        setSession(s);

        const q = await quizRepo.getById(s.quizId);
        if (q) setQuiz(q);

        // Load session answers for timeline
        try {
          const ans = await getAnswersBySessionId(sessionId);
          setAnswers(ans);
        } catch {
          // answers may not exist for older sessions
        }

        setLoading(false);
      } catch (err) {
        console.error('Failed to load result:', err);
        navigate('/');
      }
    }
    load();
  }, [sessionId, navigate]);

  if (loading || !session) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <div
          style={{
            width: '40px',
            height: '40px',
            border: '3px solid var(--accent-primary)',
            borderTopColor: 'transparent',
            borderRadius: '50%',
            animation: 'spin 0.8s linear infinite',
          }}
        />
      </div>
    );
  }

  const medalLevel = session.score >= 90 ? 'gold' : session.score >= 75 ? 'silver' : session.score >= 50 ? 'bronze' : null;
  const showConfetti = session.score >= 90;

  // Subject label
  const subjectLabel = session.subject
    ? session.subject.charAt(0).toUpperCase() + session.subject.slice(1)
    : quiz?.subject
      ? quiz.subject.charAt(0).toUpperCase() + quiz.subject.slice(1)
      : '—';

  // Accuracy percentage
  const accuracy = session.totalQuestions > 0
    ? Math.round((session.correctCount / session.totalQuestions) * 100)
    : 0;

  // Medal color mapping
  const medalColors: Record<string, string> = {
    gold: '#FFC24D',
    silver: '#B0B8C5',
    bronze: '#CD7F32',
  };

  // Encourager message
  const messageConfig = (() => {
    if (session.score >= 90) {
      return { text: 'ممتاز! أداء رائع', icon: <Star size={22} />, color: 'var(--accent-success)' };
    }
    if (session.score >= 75) {
      return { text: 'جيد جداً! عمل مشرف', icon: <CheckCircle size={22} />, color: 'var(--accent-secondary)' };
    }
    if (session.score >= 50) {
      return { text: 'يمكنك التحسن أكثر', icon: <TrendingUp size={22} />, color: 'var(--accent-secondary)' };
    }
    return { text: 'حاول مرة أخرى لتتحسن', icon: <BookOpen size={22} />, color: 'var(--accent-primary)' };
  })();

  return (
    <>
      {showConfetti && <ConfettiBurst />}

      <div
        style={{
          maxWidth: '480px',
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
          paddingBottom: '32px',
        }}
      >
        {/* ── Score Circle Card ── */}
        <div
          className="card stagger-1"
          style={{
            textAlign: 'center',
            padding: '28px 20px 24px',
            border: 'none',
            background: 'linear-gradient(135deg, var(--surface-card) 0%, var(--surface-elevated) 100%)',
            boxShadow: 'var(--shadow-elevated)',
            borderRadius: 'var(--radius-xl, 24px)',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Medal / Trophy */}
          {medalLevel && (
            <div
              style={{
                marginBottom: '8px',
                animation: 'scaleIn 0.5s ease-out 0.2s both',
                filter: 'drop-shadow(0 2px 12px rgba(0,0,0,0.12))',
                display: 'flex',
                justifyContent: 'center',
              }}
            >
              {medalLevel === 'gold' ? (
                <Trophy size={56} color={medalColors.gold} fill={medalColors.gold} />
              ) : (
                <Award
                  size={56}
                  color={medalColors[medalLevel]}
                  fill={medalColors[medalLevel]}
                />
              )}
            </div>
          )}

          {/* ScoreCircle */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              marginBottom: '8px',
              animation: 'scaleIn 0.6s ease-out 0.1s both',
            }}
          >
            <ScoreCircle score={session.score} size={170} />
          </div>

          {/* Encourager message */}
          <div
            className="stagger-2"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              margin: '6px 0 0',
              fontSize: '0.95rem',
              fontWeight: 500,
              color: messageConfig.color,
            }}
          >
            {messageConfig.icon}
            <span>{messageConfig.text}</span>
          </div>
        </div>

        {/* ── Performance Timeline ── */}
        {answers.length > 0 && (
          <div
            className="card stagger-2"
            style={{ padding: '16px 20px' }}
          >
            <h3
              style={{
                margin: '0 0 12px',
                fontSize: '0.9rem',
                fontWeight: 600,
                color: 'var(--text-primary)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <BarChart3 size={18} />
              أداء الأسئلة
            </h3>
            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                gap: '14px',
                marginBottom: '8px',
              }}
            >
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  fontSize: '0.8rem',
                  color: 'var(--accent-success)',
                  fontWeight: 500,
                }}
              >
                <CheckCircle size={14} />
                {session.correctCount} صحيح
              </span>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  fontSize: '0.8rem',
                  color: 'var(--accent-error)',
                  fontWeight: 500,
                }}
              >
                <XCircle size={14} />
                {session.wrongCount} خطأ
              </span>
            </div>
            <PerformanceTimeline answers={answers} />
            <p
              style={{
                margin: '10px 0 0',
                fontSize: '0.75rem',
                color: 'var(--text-tertiary)',
                textAlign: 'center',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '5px',
              }}
            >
              <Target size={12} />
              الدقة: {accuracy}%
            </p>
          </div>
        )}

        {/* ── Statistics Cards Grid ── */}
        <div
          className="card stagger-3"
          style={{ padding: '16px 20px' }}
        >
          <h3
            style={{
              margin: '0 0 14px',
              fontSize: '0.9rem',
              fontWeight: 600,
              color: 'var(--text-primary)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <BarChart3 size={18} />
            الإحصائيات
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <StatCard
              icon={<BookOpen size={20} />}
              label="المادة"
              value={subjectLabel}
              color="var(--accent-primary)"
              delay={0.05}
            />
            <StatCard
              icon={<BarChart3 size={20} />}
              label="عدد الأسئلة"
              value={`${session.totalQuestions}`}
              color="var(--accent-secondary, #E8860A)"
              delay={0.1}
            />
            <StatCard
              icon={<Check size={20} />}
              label="صحيح"
              value={`${session.correctCount}`}
              color="var(--accent-success, #1FA65C)"
              delay={0.15}
            />
            <StatCard
              icon={<X size={20} />}
              label="خطأ"
              value={`${session.wrongCount}`}
              color="var(--accent-error, #DB3B3B)"
              delay={0.2}
            />
            <StatCard
              icon={<Clock size={20} />}
              label="المدة الإجمالية"
              value={formatDuration(session.totalDuration)}
              color="var(--accent-primary)"
              delay={0.25}
            />
            <StatCard
              icon={<Target size={20} />}
              label="المعدل لكل سؤال"
              value={`${session.averageTimePerQuestion} ثانية`}
              color="var(--accent-secondary, #E8860A)"
              delay={0.3}
            />
          </div>
        </div>

        {/* ── Subject Breakdown ── */}
        {session.totalQuestions > 0 && (
          <div
            className="card stagger-4"
            style={{ padding: '16px 20px' }}
          >
            <h3
              style={{
                margin: '0 0 12px',
                fontSize: '0.9rem',
                fontWeight: 600,
                color: 'var(--text-primary)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <TrendingUp size={18} />
              تفصيل النتائج
            </h3>

            {/* Accuracy bar */}
            <div style={{ marginBottom: '14px' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '0.8rem',
                  marginBottom: '5px',
                }}
              >
                <span
                  style={{
                    color: 'var(--text-secondary)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px',
                  }}
                >
                  <Target size={13} />
                  نسبة النجاح
                </span>
                <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                  {accuracy}%
                </span>
              </div>
              <div
                style={{
                  width: '100%',
                  height: 10,
                  background: 'var(--border-light, #EEF0F4)',
                  borderRadius: 'var(--radius-full)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${accuracy}%`,
                    height: '100%',
                    borderRadius: 'var(--radius-full)',
                    background: accuracy >= 75
                      ? 'linear-gradient(90deg, var(--accent-success), #4ADE80)'
                      : accuracy >= 50
                        ? 'linear-gradient(90deg, var(--accent-secondary), #FBBF24)'
                        : 'linear-gradient(90deg, var(--accent-error), #F87171)',
                    transition: 'width 1s ease-out',
                    animation: 'slideUp 0.8s ease-out 0.3s both',
                  }}
                />
              </div>
            </div>

            {/* Correct / Wrong breakdown */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '12px',
              }}
            >
              <div
                style={{
                  background: 'linear-gradient(135deg, var(--success-bg, #E8F7EE), #D4F0DF)',
                  borderRadius: 'var(--radius-xl, 16px)',
                  padding: '18px 14px',
                  textAlign: 'center',
                  animation: 'scaleIn 0.4s ease-out 0.4s both',
                  transition: 'transform 0.25s ease, box-shadow 0.25s ease',
                }}
                onMouseEnter={(e) => {
                  const el = e.currentTarget as HTMLDivElement;
                  el.style.transform = 'translateY(-2px)';
                  el.style.boxShadow = '0 4px 12px rgba(31,166,92,0.15)';
                }}
                onMouseLeave={(e) => {
                  const el = e.currentTarget as HTMLDivElement;
                  el.style.transform = '';
                  el.style.boxShadow = '';
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'center',
                    marginBottom: '6px',
                  }}
                >
                  <CheckCircle size={24} color="var(--success-text, #16874A)" />
                </div>
                <div
                  style={{
                    fontSize: '1.6rem',
                    fontWeight: 700,
                    color: 'var(--success-text, #16874A)',
                  }}
                >
                  {session.correctCount}
                </div>
                <div
                  style={{
                    fontSize: '0.8rem',
                    fontWeight: 500,
                    color: 'var(--success-text, #16874A)',
                    marginTop: 2,
                  }}
                >
                  صحيح
                </div>
              </div>
              <div
                style={{
                  background: 'linear-gradient(135deg, var(--error-bg, #FDECEC), #F8D7D7)',
                  borderRadius: 'var(--radius-xl, 16px)',
                  padding: '18px 14px',
                  textAlign: 'center',
                  animation: 'scaleIn 0.4s ease-out 0.5s both',
                  transition: 'transform 0.25s ease, box-shadow 0.25s ease',
                }}
                onMouseEnter={(e) => {
                  const el = e.currentTarget as HTMLDivElement;
                  el.style.transform = 'translateY(-2px)';
                  el.style.boxShadow = '0 4px 12px rgba(219,59,59,0.15)';
                }}
                onMouseLeave={(e) => {
                  const el = e.currentTarget as HTMLDivElement;
                  el.style.transform = '';
                  el.style.boxShadow = '';
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'center',
                    marginBottom: '6px',
                  }}
                >
                  <XCircle size={24} color="var(--error-text, #B92C2C)" />
                </div>
                <div
                  style={{
                    fontSize: '1.6rem',
                    fontWeight: 700,
                    color: 'var(--error-text, #B92C2C)',
                  }}
                >
                  {session.wrongCount}
                </div>
                <div
                  style={{
                    fontSize: '0.8rem',
                    fontWeight: 500,
                    color: 'var(--error-text, #B92C2C)',
                    marginTop: 2,
                  }}
                >
                  خطأ
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── Actions ── */}
        <div
          className="stagger-5"
          style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}
        >
          {quiz && (
            <button
              onClick={() => navigate(`/quiz/${quiz.id}`)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                padding: '14px 24px',
                fontSize: '1rem',
                fontWeight: 600,
                borderRadius: 'var(--radius-lg, 14px)',
                background: 'var(--action-primary-bg)',
                color: 'var(--action-primary-text)',
                border: 'none',
                cursor: 'pointer',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                width: '100%',
                textAlign: 'center',
              }}
              onMouseEnter={(e) => {
                const el = e.currentTarget as HTMLButtonElement;
                el.style.transform = 'translateY(-2px)';
                el.style.boxShadow = 'var(--shadow-elevated, 0 8px 24px rgba(0,0,0,0.12))';
              }}
              onMouseLeave={(e) => {
                const el = e.currentTarget as HTMLButtonElement;
                el.style.transform = '';
                el.style.boxShadow = '';
              }}
            >
              <RefreshCw size={18} />
              إعادة الاختبار
            </button>
          )}

          <Link
            to={ROUTES.REVIEW(session.id)}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              padding: '12px 24px',
              fontSize: '0.95rem',
              fontWeight: 600,
              borderRadius: 'var(--radius-lg, 14px)',
              border: '1px solid var(--border-default, #DDE1E7)',
              color: 'var(--text-primary)',
              background: 'var(--surface-card)',
              textDecoration: 'none',
              transition: 'transform 0.2s ease, background 0.2s ease, border-color 0.2s ease',
              width: '100%',
              textAlign: 'center',
            }}
            onMouseEnter={(e) => {
              const el = e.currentTarget as HTMLElement;
              el.style.background = 'var(--nav-hover-bg)';
              el.style.borderColor = 'var(--accent-primary)';
              el.style.transform = 'translateY(-1px)';
            }}
            onMouseLeave={(e) => {
              const el = e.currentTarget as HTMLElement;
              el.style.background = '';
              el.style.borderColor = '';
              el.style.transform = '';
            }}
          >
            <BookOpen size={18} />
            مراجعة الإجابات مع الشرح
          </Link>

          <Link
            to={ROUTES.EXAMS}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              padding: '10px 24px',
              fontSize: '0.9rem',
              fontWeight: 500,
              color: 'var(--accent-primary)',
              borderRadius: 'var(--radius-lg, 14px)',
              textDecoration: 'none',
              transition: 'background 0.2s ease',
              width: '100%',
              textAlign: 'center',
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.background = 'var(--action-ghost-hover, rgba(42,114,230,0.06))';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.background = 'transparent';
            }}
          >
            <ArrowLeft size={16} />
            العودة للاختبارات
          </Link>
        </div>

        {/* ── Secondary Links ── */}
        <div
          className="stagger-6"
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '20px',
            marginTop: '8px',
          }}
        >
          <Link
            to={ROUTES.STATS}
            style={{
              color: 'var(--text-tertiary)',
              textDecoration: 'none',
              fontSize: '0.85rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              transition: 'color 0.2s ease',
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.color = 'var(--accent-primary)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.color = '';
            }}
          >
            <BarChart3 size={14} />
            عرض الإحصائيات
          </Link>
          <Link
            to={ROUTES.MEDALS}
            style={{
              color: 'var(--text-tertiary)',
              textDecoration: 'none',
              fontSize: '0.85rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              transition: 'color 0.2s ease',
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.color = 'var(--accent-primary)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.color = '';
            }}
          >
            <Award size={14} />
            الميداليات
          </Link>
        </div>
      </div>
    </>
  );
}
