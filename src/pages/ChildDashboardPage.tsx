import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProfilesStore } from '../stores/profiles.store';
import { useSessionStore } from '../stores/session.store';
import { LEVEL_LABELS } from '../constants/levels';
import { SUBJECT_LABELS } from '../constants/subjects';
import { ALL_SUBJECTS } from '../constants/subjects';
import type { Subject } from '../types/subject';
import type { QuizSession } from '../types/session';
import { getTodaysSessionsByProfileId, getLastWeekSessions, averageScore, calculateTrend, scoreLevel } from '../services/db/repositories/daily-quiz.repo';
import { getSessionsByProfileId } from '../services/db/repositories/sessions.repo';
import { getActiveQuizzesByLevelSubject } from '../services/db/repositories/quizzes.repo';
import { getQuestionsByQuizIdOrdered } from '../services/db/repositories/questions.repo';
import type { Quiz } from '../types/quiz';
import '../styles/animations.css';

/* ── SVG Icons ── */
import {
  User,
  Users,
  Brain,
  Target,
  Star,
  Trophy,
  BookOpen,
  Calendar,
  Clipboard,
  TrendingUp,
  BarChart3,
  Award,
  Clock,
  Check,
  CheckCircle,
  X,
  AlertCircle,
  HelpCircle,
  Download,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Plus,
} from '../components/ui/Icons';

/* ── Calendrier hebdomadaire ── */
const ARABIC_DAY_NAMES = ['السبت', 'الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];
/** JS getDay() → Arabic index: 0(Sun)→1, 1(Mon)→2, …, 5(Fri)→6, 6(Sat)→0 */
function jsDayToArabicIndex(jsDay: number) {
  return (jsDay + 1) % 7;
}
interface WeekDay {
  dateStr: string;
  dayName: string;
  isToday: boolean;
  isFuture: boolean;
  isPast: boolean;
}
function getWeekDays(): WeekDay[] {
  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];
  const jsToday = now.getDay();
  // Saturday is first day of Islamic week
  const daysToSaturday = (jsToday + 1) % 7;
  const saturday = new Date(now);
  saturday.setDate(now.getDate() - daysToSaturday);
  saturday.setHours(0, 0, 0, 0);

  const days: WeekDay[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(saturday);
    d.setDate(saturday.getDate() + i);
    d.setHours(0, 0, 0, 0);
    const dateStr = d.toISOString().split('T')[0];
    days.push({
      dateStr,
      dayName: ARABIC_DAY_NAMES[jsDayToArabicIndex(d.getDay())],
      isToday: dateStr === todayStr,
      isFuture: d.getTime() > now.getTime(),
      isPast: dateStr < todayStr,
    });
  }
  return days;
}

/** Rotation des matières sur 7 jours */
const WEEKLY_SUBJECTS: string[] = [
  'islamic_education',
  'arabic_language',
  'french_language',
  'mathematics',
  'science',
  'history_geography',
  'english_language',
];

/** Scores par matière */
interface SubjectScore {
  subject: Subject;
  label: string;
  score: number;
  count: number;
  level: 'good' | 'average' | 'weak';
}

/* ── Couleurs par matière ── */
const SUBJECT_COLORS: Record<string, { bg: string; gradient: string; iconColor: string }> = {
  islamic_education:     { bg: '#E8F0FE', gradient: 'linear-gradient(135deg, #4A90D9 0%, #2A72E6 100%)', iconColor: '#2A72E6' },
  arabic_language:       { bg: '#FEF3E8', gradient: 'linear-gradient(135deg, #E8940A 0%, #D4800A 100%)', iconColor: '#E8940A' },
  french_language:       { bg: '#FDE8EC', gradient: 'linear-gradient(135deg, #DB3B3B 0%, #C92A2A 100%)', iconColor: '#DB3B3B' },
  mathematics:           { bg: '#E8F7EE', gradient: 'linear-gradient(135deg, #1FA65C 0%, #16874A 100%)', iconColor: '#1FA65C' },
  science:               { bg: '#E4F6FB', gradient: 'linear-gradient(135deg, #0E6A80 0%, #0B5566 100%)', iconColor: '#0E6A80' },
  history_geography:     { bg: '#F3E8FF', gradient: 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)', iconColor: '#8B5CF6' },
  english_language:      { bg: '#FFF3E0', gradient: 'linear-gradient(135deg, #F97316 0%, #EA580C 100%)', iconColor: '#F97316' },
};

/* ── Icône par matière ── */
function SubjectIcon({ subject, size = 20, color }: { subject: string; size?: number; color?: string }) {
  const iconProps = { size, color: color || 'currentColor' };
  switch (subject) {
    case 'islamic_education':   return <Star {...iconProps} />;
    case 'arabic_language':     return <BookOpen {...iconProps} />;
    case 'french_language':     return <BookOpen {...iconProps} />;
    case 'mathematics':         return <Brain {...iconProps} />;
    case 'science':             return <Target {...iconProps} />;
    case 'history_geography':   return <BookOpen {...iconProps} />;
    case 'english_language':    return <BookOpen {...iconProps} />;
    default:                    return <BookOpen {...iconProps} />;
  }
}

/* ── ScoreCircle (version SVG embedded) ── */
function ScoreCircle({ score, size = 80 }: { score: number; size?: number }) {
  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color =
    score >= 75 ? 'var(--success-text)' :
    score >= 50 ? 'var(--warning-text)' :
    'var(--error-text)';

  return (
    <div style={{
      position: 'relative',
      width: size,
      height: size,
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--surface-page)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{
            transition: 'stroke-dashoffset 1s ease-out',
          }}
        />
      </svg>
      <span style={{
        position: 'absolute',
        fontSize: size * 0.3,
        fontWeight: 800,
        color,
      }}>
        {score}%
      </span>
    </div>
  );
}

/* ── Quick Stat Card ── */
function StatCard({
  icon,
  value,
  label,
  color,
  delay = 0,
}: {
  icon: React.ReactNode;
  value: string;
  label: string;
  color: string;
  delay?: number;
}) {
  return (
    <div
      className={`stagger-${Math.min(delay + 1, 6)}`}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '8px',
        padding: '18px 12px',
        borderRadius: 'var(--radius-lg)',
        background: color,
        boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
        minWidth: 0,
      }}
    >
      <div style={{
        width: 44,
        height: 44,
        borderRadius: '50%',
        background: 'rgba(255,255,255,0.3)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#fff',
      }}>
        {icon}
      </div>
      <span style={{
        fontSize: '1.25rem',
        fontWeight: 800,
        color: '#fff',
        lineHeight: 1,
      }}>
        {value}
      </span>
      <span style={{
        fontSize: '0.7rem',
        fontWeight: 600,
        color: 'rgba(255,255,255,0.85)',
      }}>
        {label}
      </span>
    </div>
  );
}

export function ChildDashboardPage() {
  const navigate = useNavigate();
  const profiles = useProfilesStore((s) => s.profiles);
  const activeProfile = useProfilesStore((s) => s.activeProfile);
  const selectProfile = useProfilesStore((s) => s.selectProfile);
  const { startQuiz } = useSessionStore();

  const [todaySessions, setTodaySessions] = useState<QuizSession[]>([]);
  const [weekSessions, setWeekSessions] = useState<QuizSession[]>([]);
  const [allSessions, setAllSessions] = useState<QuizSession[]>([]);
  const [todaysQuiz, setTodaysQuiz] = useState<Quiz | null>(null);
  const [loading, setLoading] = useState(true);
  const [startingQuiz, setStartingQuiz] = useState(false);

  const profile = activeProfile || profiles[0];

  // Charger les sessions
  useEffect(() => {
    if (!profile) { setLoading(false); return; }

    async function load() {
      setLoading(true);
      const [today, week, all] = await Promise.all([
        getTodaysSessionsByProfileId(profile.id),
        getLastWeekSessions(profile.id),
        getSessionsByProfileId(profile.id),
      ]);
      setTodaySessions(today);
      setWeekSessions(week);
      setAllSessions(all);

      // Trouver un quiz du jour pour cet enfant
      if (today.filter(s => !!s.finishedAt).length === 0) {
        // Chercher un quiz actif du même niveau
        const subjects = ALL_SUBJECTS;
        for (const subject of subjects) {
          const quizzes = await getActiveQuizzesByLevelSubject(profile.level, subject);
          if (quizzes.length > 0) {
            // Prendre un quiz que l'enfant n'a pas déjà fait récemment
            const recentQuizIds = new Set(week.map(s => s.quizId));
            const newQuiz = quizzes.find(q => !recentQuizIds.has(q.id)) || quizzes[0];
            setTodaysQuiz(newQuiz);
            break;
          }
        }
      } else {
        setTodaysQuiz(null);
      }

      setLoading(false);
    }
    load();
  }, [profile?.id]);

  // Analyse hebdo
  const weeklyStats = useMemo(() => {
    if (!profile || weekSessions.length === 0) return null;
    const finished = weekSessions.filter(s => !!s.finishedAt);
    const avg = averageScore(finished);
    const trend = calculateTrend(finished);
    const best = Math.max(...finished.map(s => s.score));
    const worst = Math.min(...finished.map(s => s.score));

    // Scores par matière
    const bySubject: SubjectScore[] = ALL_SUBJECTS.map(subject => {
      const subSessions = finished.filter(s => s.subject === subject);
      if (subSessions.length === 0) return null;
      const avgSub = averageScore(subSessions);
      const level = scoreLevel(avgSub);
      return {
        subject,
        label: SUBJECT_LABELS[subject],
        score: avgSub,
        count: subSessions.length,
        level,
      };
    }).filter(Boolean) as SubjectScore[];

    const weakSubjects = bySubject.filter(s => s.level === 'weak').map(s => s.label);

    return {
      totalQuizzes: finished.length,
      averageScore: avg,
      bestScore: best,
      worstScore: worst,
      trend,
      bySubject,
      weakSubjects,
      daysActive: new Set(finished.map(s => s.startedAt.slice(0, 10))).size,
    };
  }, [weekSessions, profile?.id]);

  // Jours de la semaine courante et sessions associées
  const weekDays = useMemo(() => getWeekDays(), []);
  const daySessionMap = useMemo(() => {
    const map = new Map<string, QuizSession>();
    for (const s of allSessions) {
      if (!s.finishedAt) continue;
      const dayKey = s.startedAt?.slice(0, 10);
      if (dayKey && !map.has(dayKey)) map.set(dayKey, s);
    }
    return map;
  }, [allSessions]);

  // Afficher le score total
  const todayDone = todaySessions.filter(s => !!s.finishedAt);
  const hasDoneToday = todayDone.length > 0;

  // Commencer le quiz quotidien
  const handleStartQuiz = async () => {
    if (!todaysQuiz || !profile) return;
    setStartingQuiz(true);
    try {
      const questions = await getQuestionsByQuizIdOrdered(todaysQuiz.id);
      if (questions.length === 0) {
        alert('لا توجد أسئلة لهذا الاختبار');
        setStartingQuiz(false);
        return;
      }
      startQuiz(todaysQuiz, questions, profile.id);
      navigate(`/child-quiz/${todaysQuiz.id}`);
    } catch (err) {
      console.error(err);
      setStartingQuiz(false);
    }
  };

  /* ── Si aucun profil ── */
  if (!profile) {
    return (
      <div className="stagger-1" style={{ maxWidth: '500px', margin: '0 auto', textAlign: 'center', padding: '60px 20px' }}>
        <div style={{
          width: 80,
          height: 80,
          margin: '0 auto 16px',
          background: 'var(--surface-card)',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--text-tertiary)',
          boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
        }}>
          <Users size={40} />
        </div>
        <h2 style={{ color: 'var(--text-primary)', margin: '0 0 8px 0' }}>لا يوجد أطفال</h2>
        <p style={{ color: 'var(--text-secondary)', margin: '0 0 24px 0' }}>
          أنشئ ملفًا شخصيًا لطفلك أولاً
        </p>
        <button onClick={() => navigate('/profiles')} className="btn btn-primary">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Plus size={18} />
            إنشاء ملف شخصي
          </span>
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px', paddingBottom: '40px' }}>
      {/* ── En-tête enfant ── */}
      <div className="stagger-1" style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        {/* Sélecteur d'enfant */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', flex: 1 }}>
          {profiles.map((p, i) => {
            const isActive = p.id === profile.id;
            return (
              <button
                key={p.id}
                onClick={() => selectProfile(p.id)}
                className={isActive ? 'btn btn-primary' : 'btn btn-ghost'}
                style={{
                  fontSize: '0.85rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  borderRadius: 'var(--radius-full, 999px)',
                  padding: '6px 14px',
                }}
              >
                <User size={16} />
                {p.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Carte d'accueil enfant ── */}
      <div className="stagger-1" style={{
        padding: '32px 24px',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        borderRadius: 'var(--radius-lg)',
        textAlign: 'center',
        color: '#fff',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Decorative circles */}
        <div style={{
          position: 'absolute',
          top: -20,
          right: -20,
          width: 100,
          height: 100,
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.08)',
        }} />
        <div style={{
          position: 'absolute',
          bottom: -30,
          left: -10,
          width: 80,
          height: 80,
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.06)',
        }} />
        <div style={{
          width: 64,
          height: 64,
          margin: '0 auto 12px',
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          zIndex: 1,
        }}>
          <GraduationCap size={32} />
        </div>
        <h1 style={{ fontSize: '1.4rem', fontWeight: 700, margin: '0 0 4px 0', color: '#fff', position: 'relative', zIndex: 1 }}>
          مرحباً، {profile.name}!
        </h1>
        <p style={{ fontSize: '0.85rem', opacity: 0.9, margin: 0, position: 'relative', zIndex: 1 }}>
          {LEVEL_LABELS[profile.level]}
        </p>
      </div>

      {loading && (
        <div style={{ textAlign: 'center', padding: '30px' }}>
          <div style={{ width: '36px', height: '36px', border: '3px solid var(--accent-primary)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto' }} />
        </div>
      )}

      {!loading && (
        <>
          {/* ── Quiz du jour ── */}
          <div className={`stagger-2`} style={{
            padding: '28px 24px',
            textAlign: 'center',
            borderRadius: 'var(--radius-lg)',
            background: hasDoneToday
              ? 'linear-gradient(135deg, #E8F7EE 0%, #D4EDDA 100%)'
              : 'linear-gradient(135deg, #EAF2FF 0%, #D6E4FF 100%)',
            border: hasDoneToday
              ? '2px solid var(--success-border)'
              : '2px solid transparent',
            position: 'relative',
            overflow: 'hidden',
          }}>
            {/* Decorative icon */}
            <div style={{
              position: 'absolute',
              top: -10,
              left: -10,
              width: 80,
              height: 80,
              borderRadius: '50%',
              background: hasDoneToday ? 'rgba(22,135,74,0.06)' : 'rgba(42,114,230,0.06)',
            }} />
            <div style={{
              width: 56,
              height: 56,
              margin: '0 auto 12px',
              borderRadius: '50%',
              background: hasDoneToday ? 'var(--success-bg)' : 'var(--accent-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: hasDoneToday ? 'var(--success-text)' : '#fff',
              position: 'relative',
              zIndex: 1,
            }}>
              {hasDoneToday ? <CheckCircle size={28} /> : <Clipboard size={28} />}
            </div>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 6px 0', position: 'relative', zIndex: 1 }}>
              {hasDoneToday ? 'أحسنت!' : 'الاختبار اليومي'}
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: '0 0 16px 0', position: 'relative', zIndex: 1 }}>
              {hasDoneToday
                ? `لقد أكملت اختبار اليوم!`
                : 'هل أنت مستعد لاختبار اليوم؟'
              }
            </p>
            {hasDoneToday ? (
              <div style={{ position: 'relative', zIndex: 1 }}>
                <ScoreCircle score={todayDone[0].score} size={80} />
              </div>
            ) : (
              <button
                onClick={handleStartQuiz}
                disabled={startingQuiz || !todaysQuiz}
                style={{
                  fontSize: '1.1rem',
                  fontWeight: 700,
                  padding: '16px 48px',
                  borderRadius: 'var(--radius-lg)',
                  border: 'none',
                  cursor: startingQuiz ? 'wait' : 'pointer',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: '#fff',
                  boxShadow: '0 4px 20px rgba(102,126,234,0.4)',
                  transition: 'all 0.3s ease',
                  animation: 'pulse 2s ease-in-out infinite',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 10,
                  position: 'relative',
                  zIndex: 1,
                  opacity: startingQuiz || !todaysQuiz ? 0.7 : 1,
                }}
                onMouseEnter={(e) => { if (!startingQuiz && todaysQuiz) { e.currentTarget.style.transform = 'scale(1.05)'; e.currentTarget.style.boxShadow = '0 6px 28px rgba(102,126,234,0.5)'; }}}
                onMouseLeave={(e) => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(102,126,234,0.4)'; }}
              >
                <Star size={22} />
                {startingQuiz ? 'جاري التحميل...' : 'ابدأ الاختبار اليومي'}
              </button>
            )}
            {!hasDoneToday && !todaysQuiz && !loading && (
              <p style={{ color: 'var(--text-tertiary)', fontSize: '0.85rem', marginTop: '12px', position: 'relative', zIndex: 1 }}>
                لا توجد اختبارات متاحة لمستوى {LEVEL_LABELS[profile.level]}
              </p>
            )}
          </div>

          {/* ── خطة الأسبوع ── */}
          <div className="stagger-3" style={{
            background: 'var(--surface-card)',
            borderRadius: 'var(--radius-lg)',
            padding: '20px',
            boxShadow: 'var(--card-shadow)',
          }}>
            <h2 style={{
              fontSize: '1rem',
              fontWeight: 700,
              color: 'var(--text-primary)',
              margin: '0 0 14px 0',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}>
              <div style={{
                width: 32,
                height: 32,
                borderRadius: '8px',
                background: 'var(--accent-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
              }}>
                <Calendar size={16} />
              </div>
              خطة الأسبوع
            </h2>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(7, 1fr)',
              gap: '8px',
              direction: 'ltr',
            }}>
              {weekDays.map((day, idx) => {
                const session = daySessionMap.get(day.dateStr);
                const done = !!session;
                const subjectKey = WEEKLY_SUBJECTS[idx % WEEKLY_SUBJECTS.length];
                const subjectLabel = SUBJECT_LABELS[subjectKey as Subject] || subjectKey;
                const dayNum = new Date(day.dateStr + 'T00:00:00').getDate();
                const subjectColor = SUBJECT_COLORS[subjectKey] || { bg: 'var(--surface-page)', gradient: 'var(--accent-primary)', iconColor: 'var(--accent-primary)' };
                const scoreColor = done
                  ? (session!.score >= 75 ? 'var(--success-text)' : session!.score >= 50 ? 'var(--warning-text)' : 'var(--error-text)')
                  : 'var(--text-tertiary)';

                return (
                  <div
                    key={day.dateStr}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '4px',
                      padding: '10px 4px 8px',
                      borderRadius: 'var(--radius-md)',
                      background: day.isToday
                        ? subjectColor.gradient
                        : done
                          ? subjectColor.bg
                          : day.isFuture
                            ? 'var(--surface-page)'
                            : 'var(--error-bg)',
                      opacity: day.isFuture ? 0.55 : 1,
                      transition: 'all 0.2s ease',
                      minWidth: 0,
                      position: 'relative',
                    }}
                  >
                    {/* Day name */}
                    <span style={{
                      fontSize: '0.6rem',
                      fontWeight: 700,
                      color: day.isToday ? '#fff' : 'var(--text-tertiary)',
                      whiteSpace: 'nowrap',
                    }}>
                      {day.dayName}
                    </span>
                    {/* Day number circle */}
                    <div style={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: day.isToday
                        ? 'rgba(255,255,255,0.25)'
                        : done
                          ? 'var(--success-bg)'
                          : 'var(--surface-card)',
                      fontSize: '0.7rem',
                      fontWeight: 800,
                      color: day.isToday ? '#fff' : 'var(--text-primary)',
                    }}>
                      {dayNum}
                    </div>
                    {/* Subject name (compact) */}
                    <span style={{
                      fontSize: '0.5rem',
                      fontWeight: 600,
                      color: day.isToday ? 'rgba(255,255,255,0.9)' : 'var(--text-secondary)',
                      textAlign: 'center',
                      lineHeight: 1.2,
                      maxWidth: '100%',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}>
                      {subjectLabel.substring(0, 6)}
                    </span>
                    {/* Status: score or icon */}
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 2,
                      fontSize: '0.65rem',
                      fontWeight: 700,
                      color: day.isToday ? '#fff' : scoreColor,
                    }}>
                      {done ? (
                        <span>{session!.score}%</span>
                      ) : day.isToday ? (
                        <span style={{ display: 'flex' }}><Star size={10} /></span>
                      ) : day.isFuture ? (
                        <span style={{ opacity: 0.4 }}><HelpCircle size={10} /></span>
                      ) : (
                        <span style={{ display: 'flex' }}><X size={10} /></span>
                      )}
                    </div>
                    {/* Dot indicator for done days */}
                    {done && (
                      <div style={{
                        position: 'absolute',
                        bottom: 2,
                        width: 5,
                        height: 5,
                        borderRadius: '50%',
                        background: 'var(--success-text)',
                      }} />
                    )}
                  </div>
                );
              })}
            </div>
            <p style={{
              fontSize: '0.75rem',
              color: 'var(--text-tertiary)',
              textAlign: 'center',
              margin: '12px 0 0 0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 4,
            }}>
              <Target size={12} />
              {weekDays.filter(d => daySessionMap.has(d.dateStr)).length}/7 أيام — أكمل اختباراً كل يوم لتحافظ على مستواك
            </p>
          </div>

          {/* ── تقدم الأسبوع ── */}
          {weeklyStats && (
            <>
              <h2 className="stagger-3" style={{
                fontSize: '1rem',
                fontWeight: 700,
                color: 'var(--text-primary)',
                margin: '8px 0 0 0',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}>
                <div style={{
                  width: 32,
                  height: 32,
                  borderRadius: '8px',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#fff',
                }}>
                  <BarChart3 size={16} />
                </div>
                تقدم هذا الأسبوع
              </h2>

              {/* Stats rapides — cartes colorées */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
                gap: '10px',
              }}>
                <StatCard
                  icon={<Clipboard size={20} />}
                  value={String(weeklyStats.totalQuizzes)}
                  label="اختبارات"
                  color="linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
                  delay={0}
                />
                <StatCard
                  icon={<Calendar size={20} />}
                  value={`${weeklyStats.daysActive}/7`}
                  label="أيام النشاط"
                  color="linear-gradient(135deg, #4A90D9 0%, #357ABD 100%)"
                  delay={1}
                />
                <StatCard
                  icon={<Target size={20} />}
                  value={`${weeklyStats.averageScore}%`}
                  label="المعدل"
                  color="linear-gradient(135deg, #1FA65C 0%, #16874A 100%)"
                  delay={2}
                />
                <StatCard
                  icon={<Trophy size={20} />}
                  value={`${weeklyStats.bestScore}%`}
                  label="أفضل"
                  color="linear-gradient(135deg, #F97316 0%, #D4800A 100%)"
                  delay={3}
                />
              </div>

              {/* Score par matière */}
              {weeklyStats.bySubject.length > 0 && (
                <div className="stagger-4" style={{
                  background: 'var(--surface-card)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '20px',
                  boxShadow: 'var(--card-shadow)',
                }}>
                  <h3 style={{
                    fontSize: '0.95rem',
                    fontWeight: 700,
                    color: 'var(--text-primary)',
                    margin: '0 0 16px 0',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                  }}>
                    <div style={{
                      width: 28,
                      height: 28,
                      borderRadius: '8px',
                      background: 'var(--accent-primary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#fff',
                    }}>
                      <BookOpen size={14} />
                    </div>
                    المستوى حسب المواد
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    {weeklyStats.bySubject.map(sub => {
                      const colors = SUBJECT_COLORS[sub.subject] || { bg: 'var(--surface-page)', gradient: 'var(--accent-primary)', iconColor: 'var(--accent-primary)' };
                      return (
                        <div key={sub.subject}>
                          <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: '6px',
                          }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <SubjectIcon subject={sub.subject} size={16} color={colors.iconColor} />
                              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                                {sub.label}
                              </span>
                            </div>
                            <span style={{
                              fontSize: '0.85rem',
                              fontWeight: 700,
                              color: sub.level === 'good' ? 'var(--success-text)' : sub.level === 'average' ? 'var(--warning-text)' : 'var(--error-text)',
                            }}>
                              {sub.score}%
                            </span>
                          </div>
                          <div style={{
                            width: '100%',
                            height: '10px',
                            background: 'var(--surface-page)',
                            borderRadius: '999px',
                            overflow: 'hidden',
                            position: 'relative',
                          }}>
                            <div style={{
                              width: `${sub.score}%`,
                              height: '100%',
                              background: sub.level === 'good'
                                ? 'linear-gradient(90deg, #1FA65C, #2ED573)'
                                : sub.level === 'average'
                                  ? 'linear-gradient(90deg, #E8940A, #FFA502)'
                                  : 'linear-gradient(90deg, #DB3B3B, #FF6B6B)',
                              borderRadius: '999px',
                              transition: 'width 0.8s ease',
                              position: 'relative',
                            }}>
                              {/* Shimmer effect */}
                              <div style={{
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                width: '100%',
                                height: '100%',
                                background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.25), transparent)',
                                animation: 'shimmer 2s infinite',
                                borderRadius: '999px',
                              }} />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Tendances */}
              <div className="stagger-5" style={{
                background: 'var(--surface-card)',
                borderRadius: 'var(--radius-lg)',
                padding: '20px',
                textAlign: 'center',
                boxShadow: 'var(--card-shadow)',
              }}>
                <div style={{
                  width: 56,
                  height: 56,
                  margin: '0 auto 10px',
                  borderRadius: '50%',
                  background: weeklyStats.trend === 'up'
                    ? 'var(--success-bg)'
                    : weeklyStats.trend === 'down'
                      ? 'var(--error-bg)'
                      : 'var(--surface-page)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: weeklyStats.trend === 'up'
                    ? 'var(--success-text)'
                    : weeklyStats.trend === 'down'
                      ? 'var(--error-text)'
                      : 'var(--text-tertiary)',
                }}>
                  {weeklyStats.trend === 'up' ? (
                    <TrendingUp size={28} />
                  ) : weeklyStats.trend === 'down' ? (
                    <div style={{ transform: 'rotate(180deg)' }}>
                      <TrendingUp size={28} />
                    </div>
                  ) : (
                    <ChevronLeft size={28} />
                  )}
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>
                  {weeklyStats.trend === 'up'
                    ? 'مستوى في تحسن مستمر! أحسنت'
                    : weeklyStats.trend === 'down'
                      ? 'مستوى في تراجع، حاول التركيز أكثر'
                      : 'المستوى مستقر، استمر في العمل'
                  }
                </p>
              </div>

              {/* Matières faibles */}
              {weeklyStats.weakSubjects.length > 0 && (
                <div className="stagger-5" style={{
                  background: 'var(--warning-bg)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '20px',
                  border: '2px solid var(--warning-border)',
                }}>
                  <h3 style={{
                    fontSize: '1rem',
                    fontWeight: 700,
                    color: 'var(--warning-text)',
                    margin: '0 0 8px 0',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                  }}>
                    <AlertCircle size={20} />
                    تحتاج إلى تحسين
                  </h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>
                    المواد التي تحتاج إلى مزيد من العمل: <strong>{weeklyStats.weakSubjects.join('، ')}</strong>
                  </p>
                </div>
              )}
            </>
          )}

          {/* ── Pas encore de quiz ── */}
          {!weeklyStats && allSessions.length === 0 && (
            <div className="stagger-3" style={{
              background: 'var(--surface-card)',
              borderRadius: 'var(--radius-lg)',
              textAlign: 'center',
              padding: '30px 20px',
              boxShadow: 'var(--card-shadow)',
            }}>
              <div style={{
                width: 64,
                height: 64,
                margin: '0 auto 12px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
              }}>
                <Award size={28} />
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', margin: 0 }}>
                ابدأ أول اختبار لك اليوم!
              </p>
            </div>
          )}

          {/* ── Plan d'action ── */}
          {weeklyStats && weeklyStats.weakSubjects.length > 0 && (
            <div className="stagger-6" style={{
              background: 'var(--surface-card)',
              borderRadius: 'var(--radius-lg)',
              padding: '20px',
              boxShadow: 'var(--card-shadow)',
            }}>
              <h3 style={{
                fontSize: '1rem',
                fontWeight: 700,
                color: 'var(--text-primary)',
                margin: '0 0 12px 0',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}>
                <div style={{
                  width: 28,
                  height: 28,
                  borderRadius: '8px',
                  background: 'var(--accent-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#fff',
                }}>
                  <Clipboard size={14} />
                </div>
                خطة العمل
              </h3>
              <ul style={{
                margin: 0,
                padding: '0 20px 0 0',
                color: 'var(--text-secondary)',
                fontSize: '0.9rem',
                lineHeight: 2,
                listStyle: 'none',
              }}>
                <li style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                  <Target size={14} style={{ marginTop: 5, flexShrink: 0, color: 'var(--accent-primary)' }} />
                  <span>ركز على المواد الضعيفة: <strong>{weeklyStats.weakSubjects.join('، ')}</strong></span>
                </li>
                <li style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                  <Brain size={14} style={{ marginTop: 5, flexShrink: 0, color: 'var(--accent-primary)' }} />
                  <span>حاول حل اختبار واحد على الأقل في كل مادة ضعيفة هذا الأسبوع</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                  <BookOpen size={14} style={{ marginTop: 5, flexShrink: 0, color: 'var(--accent-primary)' }} />
                  <span>راجع الدروس قبل البدء بالاختبار</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                  <Clock size={14} style={{ marginTop: 5, flexShrink: 0, color: 'var(--accent-primary)' }} />
                  <span>خذ وقتك في الإجابة، لا تتعجل</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                  <HelpCircle size={14} style={{ marginTop: 5, flexShrink: 0, color: 'var(--accent-primary)' }} />
                  <span>اسأل والديك أو معلمك عن النقاط التي لم تفهمها</span>
                </li>
              </ul>
            </div>
          )}

          {/* ── PDF Export ── */}
          {allSessions.length > 0 && (
            <div className="stagger-6" style={{ textAlign: 'center', marginTop: '8px' }}>
              <button
                onClick={() => navigate('/weekly-report')}
                className="btn btn-ghost"
                style={{
                  fontSize: '0.9rem',
                  padding: '10px 24px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <Download size={18} />
                تقرير أسبوعي PDF
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
