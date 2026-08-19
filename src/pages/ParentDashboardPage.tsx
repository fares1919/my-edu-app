import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/auth.store';
import { useProfilesStore } from '../stores/profiles.store';
import { getSessionsByProfileId } from '../services/db/repositories/sessions.repo';
import { getLastWeekSessions, averageScore, calculateTrend, scoreLevel } from '../services/db/repositories/daily-quiz.repo';
import { LEVEL_LABELS } from '../constants/levels';
import { SUBJECT_LABELS } from '../constants/subjects';
import { ALL_SUBJECTS } from '../constants/subjects';
import type { QuizSession } from '../types/session';
import type { Subject } from '../types/subject';

// ─── Types ──────────────────────────────────────

interface ChildStat {
  id: string;
  name: string;
  avatar: string | undefined;
  level: string;
  quizzesTaken: number;
  avgScore: number;
}

interface WeekSubjectScore {
  subject: Subject;
  label: string;
  score: number;
  count: number;
  level: 'good' | 'average' | 'weak';
}

interface ChildWeekData {
  totalQuizzes: number;
  averageScore: number;
  daysActive: number;
  trend: 'up' | 'down' | 'stable';
  bySubject: WeekSubjectScore[];
  weakSubjects: string[];
  bestScore: number;
  worstScore: number;
}

// ─── Styles ─────────────────────────────────────

const styles = {
  container: {
    maxWidth: '900px',
    margin: '0 auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
    padding: '24px 16px',
    direction: 'rtl',
  } as React.CSSProperties,
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '12px',
  } as React.CSSProperties,
  headerTitle: {
    fontSize: '1.5rem',
    fontWeight: 700,
    color: 'var(--text-primary)',
    margin: 0,
  } as React.CSSProperties,
  headerSub: {
    fontSize: '0.875rem',
    color: 'var(--text-tertiary)',
    margin: '4px 0 0 0',
  } as React.CSSProperties,
  headerActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  } as React.CSSProperties,
  btnLogout: {
    padding: '8px 16px',
    fontSize: '0.875rem',
    fontWeight: 500,
    border: '1px solid var(--error-border, #fecaca)',
    borderRadius: 'var(--radius-md, 8px)',
    background: 'var(--error-bg, #fef2f2)',
    color: 'var(--error-text, #dc2626)',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  } as React.CSSProperties,
  sectionHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '12px',
    marginTop: '8px',
  } as React.CSSProperties,
  sectionTitle: {
    fontSize: '1.25rem',
    fontWeight: 600,
    color: 'var(--text-primary)',
    margin: 0,
  } as React.CSSProperties,
  btnAdd: {
    padding: '10px 20px',
    fontSize: '0.875rem',
    fontWeight: 600,
    border: 'none',
    borderRadius: 'var(--radius-md, 8px)',
    background: 'var(--accent-primary, #4f46e5)',
    color: '#fff',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    transition: 'opacity 0.15s ease',
  } as React.CSSProperties,
  emptyCard: {
    textAlign: 'center',
    padding: '40px 20px',
    color: 'var(--text-tertiary)',
    fontSize: '0.95rem',
  } as React.CSSProperties,
  childCard: {
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  } as React.CSSProperties,
  childHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '12px',
  } as React.CSSProperties,
  childInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  } as React.CSSProperties,
  avatar: {
    fontSize: '2.5rem',
    lineHeight: 1,
    width: '48px',
    height: '48px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 'var(--radius-full, 50%)',
    background: 'var(--surface-page, #f3f4f6)',
  } as React.CSSProperties,
  childName: {
    fontSize: '1.125rem',
    fontWeight: 700,
    color: 'var(--text-primary)',
    margin: 0,
  } as React.CSSProperties,
  childLevel: {
    fontSize: '0.8125rem',
    color: 'var(--text-tertiary)',
    margin: '2px 0 0 0',
  } as React.CSSProperties,
  statsRow: {
    display: 'flex',
    gap: '16px',
    flexWrap: 'wrap',
  } as React.CSSProperties,
  statBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '0.875rem',
    color: 'var(--text-secondary)',
    background: 'var(--surface-page, #f3f4f6)',
    padding: '6px 12px',
    borderRadius: 'var(--radius-md, 8px)',
  } as React.CSSProperties,
  statValue: {
    fontWeight: 700,
    color: 'var(--text-primary)',
  } as React.CSSProperties,
  scoreColor: (avg: number) => {
    if (avg >= 75) return 'var(--success-text, #28a745)';
    if (avg >= 50) return 'var(--warning-text, #e67e22)';
    return 'var(--error-text, #dc3545)';
  },
  progressBar: {
    height: '6px',
    borderRadius: '3px',
    overflow: 'hidden',
  } as React.CSSProperties,
  progressFill: (avg: number) => ({
    height: '100%',
    width: `${avg}%`,
    borderRadius: '3px',
    background: avg >= 75 ? 'var(--success-text, #28a745)'
      : avg >= 50 ? 'var(--warning-text, #e67e22)'
      : 'var(--error-text, #dc3545)',
    transition: 'width 0.6s ease',
  } as React.CSSProperties),
  actions: {
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap',
  } as React.CSSProperties,
  actionBtn: {
    padding: '8px 16px',
    fontSize: '0.8125rem',
    fontWeight: 500,
    border: '1px solid var(--border-light, #d1d5db)',
    borderRadius: 'var(--radius-md, 8px)',
    background: 'var(--surface-card)',
    color: 'var(--text-primary)',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
    textDecoration: 'none',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
  } as React.CSSProperties,
  loadingContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '60vh',
  } as React.CSSProperties,
  loadingInner: {
    textAlign: 'center',
  } as React.CSSProperties,
  spinner: {
    width: '40px',
    height: '40px',
    border: '3px solid var(--accent-primary)',
    borderTopColor: 'transparent',
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
    margin: '0 auto 16px',
  } as React.CSSProperties,
};

// ─── Component ──────────────────────────────────

export function ParentDashboardPage() {
  const navigate = useNavigate();
  const { logoutParent } = useAuthStore();
  const parentSession = useAuthStore((s) => s.parentSession);
  const { profiles, loadProfiles } = useProfilesStore();
  const [childStats, setChildStats] = useState<ChildStat[]>([]);
  const [weekData, setWeekData] = useState<Record<string, ChildWeekData>>({});
  const [expandedChild, setExpandedChild] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Redirect if not a parent session
  useEffect(() => {
    if (!parentSession) {
      navigate('/parent/login', { replace: true });
    }
  }, [parentSession, navigate]);

  // Load profiles on mount
  useEffect(() => {
    loadProfiles();
  }, [loadProfiles]);

  // Compute child stats whenever profiles or parent session changes
  useEffect(() => {
    if (!parentSession) return;

    let cancelled = false;

    const computeStats = async () => {
      setLoading(true);
      try {
        const children = profiles.filter(
          (p) => p.parentCode === parentSession.code
        );

        const stats: ChildStat[] = [];
        const weekMap: Record<string, ChildWeekData> = {};
        for (const child of children) {
          const sessions: QuizSession[] = await getSessionsByProfileId(child.id);
          const finished = sessions.filter((s) => s.finishedAt);
          const avg =
            finished.length > 0
              ? Math.round(
                  finished.reduce((sum, s) => sum + s.score, 0) /
                    finished.length
                )
              : 0;

          // Analyse hebdomadaire
          const weekSessions = await getLastWeekSessions(child.id);
          const weekFinished = weekSessions.filter(s => !!s.finishedAt);
          if (weekFinished.length > 0) {
            const weekAvg = averageScore(weekFinished);
            const trend = calculateTrend(weekFinished);
            const best = Math.max(...weekFinished.map(s => s.score));
            const worst = Math.min(...weekFinished.map(s => s.score));
            const bySubject: WeekSubjectScore[] = ALL_SUBJECTS.map(subject => {
              const subSessions = weekFinished.filter(s => s.subject === subject);
              if (subSessions.length === 0) return null;
              const subAvg = averageScore(subSessions);
              return {
                subject,
                label: SUBJECT_LABELS[subject],
                score: subAvg,
                count: subSessions.length,
                level: scoreLevel(subAvg),
              };
            }).filter(Boolean) as WeekSubjectScore[];
            const weakSubjects = bySubject.filter(s => s.level === 'weak').map(s => s.label);
            weekMap[child.id] = {
              totalQuizzes: weekFinished.length,
              averageScore: weekAvg,
              daysActive: new Set(weekFinished.map(s => s.startedAt.slice(0, 10))).size,
              trend,
              bySubject,
              weakSubjects,
              bestScore: best,
              worstScore: worst,
            };
          }

          if (cancelled) return;

          stats.push({
            id: child.id,
            name: child.name,
            avatar: child.avatar,
            level: child.level,
            quizzesTaken: finished.length,
            avgScore: avg,
          });
        }

        if (!cancelled) {
          setChildStats(stats);
          setWeekData(weekMap);
          setLoading(false);
        }
      } catch (err) {
        console.error('Failed to load child stats:', err);
        if (!cancelled) setLoading(false);
      }
    };

    computeStats();

    return () => {
      cancelled = true;
    };
  }, [profiles, parentSession]);

  const handleLogout = () => {
    logoutParent();
    navigate('/parent/login', { replace: true });
  };

  // ─── Guard: not parent ────────────────────────
  if (!parentSession) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: 'var(--surface-page)' }}>
        <p style={{ color: 'var(--text-secondary)' }}>جاري التحقق من الجلسة...</p>
      </div>
    );
  }

  // ─── Loading state ────────────────────────────
  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.loadingInner}>
          <div style={styles.spinner} />
          <p style={{ color: 'var(--text-tertiary)' }}>جاري تحميل البيانات...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* ── Header ─────────────────────────────── */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.headerTitle}>
            مرحباً، {parentSession?.name || 'ولي الأمر'}
          </h1>
          <p style={styles.headerSub}>
            رمز العائلة: <strong>{parentSession?.code}</strong>
          </p>
        </div>
        <div style={styles.headerActions}>
          <button style={styles.btnLogout} onClick={handleLogout}>
            🚪 تسجيل الخروج
          </button>
        </div>
      </div>

      {/* ── Section: أبنائي ──────────────────────── */}
      <div style={styles.sectionHeader}>
        <h2 style={styles.sectionTitle}>👨‍👧‍👦 أبنائي</h2>
        <button
          style={styles.btnAdd}
          onClick={() => navigate('/profiles')}
        >
          + إضافة طفل
        </button>
      </div>

      {/* ── Empty state ──────────────────────────── */}
      {childStats.length === 0 && (
        <div className="card" style={styles.emptyCard}>
          <p style={{ margin: 0 }}>
            لا يوجد أطفال مرتبطون برمز العائلة هذا بعد.
          </p>
          <p style={{ margin: '8px 0 0 0', fontSize: '0.875rem' }}>
            يمكنك إضافة طفل جديد من زر &laquo;إضافة طفل&raquo; أعلاه.
          </p>
        </div>
      )}

      {/* ── Children cards ───────────────────────── */}
      {childStats.map((child) => (
        <div key={child.id} className="card" style={styles.childCard}>
          {/* Header */}
          <div style={styles.childHeader}>
            <div style={styles.childInfo}>
              <div style={styles.avatar}>
                {child.avatar || '👤'}
              </div>
              <div>
                <h3 style={styles.childName}>{child.name}</h3>
                <p style={styles.childLevel}>
                  {LEVEL_LABELS[child.level as keyof typeof LEVEL_LABELS] ||
                    child.level}
                </p>
              </div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div
                style={{
                  fontSize: '1.75rem',
                  fontWeight: 700,
                  color: styles.scoreColor(child.avgScore),
                }}
              >
                {child.avgScore}%
              </div>
              <div
                style={{
                  fontSize: '0.75rem',
                  color: 'var(--text-tertiary)',
                }}
              >
                المعدل
              </div>
            </div>
          </div>

          {/* Progress bar */}
          <div className="progress" style={styles.progressBar}>
            <div style={styles.progressFill(child.avgScore)} />
          </div>

          {/* Stats */}
          <div style={styles.statsRow}>
            <div style={styles.statBadge}>
              📝{' '}
              <span style={styles.statValue}>{child.quizzesTaken}</span>{' '}
              اختبار{child.quizzesTaken > 1 ? 'ات' : ''}
            </div>
            <div style={styles.statBadge}>
              📊{' '}
              <span
                style={{
                  ...styles.statValue,
                  color: styles.scoreColor(child.avgScore),
                }}
              >
                {child.avgScore}%
              </span>{' '}
              متوسط
            </div>
          </div>

          {/* Actions */}
          <div style={styles.actions}>
            <button
              style={styles.actionBtn}
              onClick={() => navigate('/exams')}
            >
              📚 اختبارات
            </button>
            <button
              style={{
                ...styles.actionBtn,
                background: expandedChild === child.id ? 'var(--accent-primary)' : 'var(--surface-card)',
                color: expandedChild === child.id ? '#fff' : 'var(--text-primary)',
              }}
              onClick={() => setExpandedChild(expandedChild === child.id ? null : child.id)}
            >
              {expandedChild === child.id ? '🔽 إخفاء التحليل' : '📊 تحليل الأسبوع'}
            </button>
          </div>

          {/* ── Weekly Analysis (expandable) ── */}
          {expandedChild === child.id && weekData[child.id] && (
            <div style={{ marginTop: '8px', paddingTop: '16px', borderTop: '1px solid var(--border-default)' }}>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)', margin: '0 0 12px 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
                📈 تحليل الأسبوع
              </h4>

              {/* Mini stats */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))', gap: '8px', marginBottom: '16px' }}>
                <div style={{ textAlign: 'center', padding: '12px 8px', background: 'var(--surface-page)', borderRadius: 'var(--radius-md)' }}>
                  <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>{weekData[child.id].totalQuizzes}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>اختبارات</div>
                </div>
                <div style={{ textAlign: 'center', padding: '12px 8px', background: 'var(--surface-page)', borderRadius: 'var(--radius-md)' }}>
                  <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>{weekData[child.id].daysActive}/7</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>أيام نشاط</div>
                </div>
                <div style={{ textAlign: 'center', padding: '12px 8px', background: 'var(--surface-page)', borderRadius: 'var(--radius-md)' }}>
                  <div style={{ fontSize: '1.25rem', fontWeight: 700, color: styles.scoreColor(weekData[child.id].averageScore) }}>{weekData[child.id].averageScore}%</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>متوسط الأسبوع</div>
                </div>
                <div style={{ textAlign: 'center', padding: '12px 8px', background: 'var(--surface-page)', borderRadius: 'var(--radius-md)' }}>
                  <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                    {weekData[child.id].trend === 'up' ? '📈' : weekData[child.id].trend === 'down' ? '📉' : '➡️'}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>اتجاه</div>
                </div>
              </div>

              {/* Matières */}
              {weekData[child.id].bySubject.length > 0 && (
                <div style={{ marginBottom: '12px' }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '8px' }}>
                    🎯 المستوى حسب المواد
                  </div>
                  {weekData[child.id].bySubject.map(sub => (
                    <div key={sub.subject} style={{ marginBottom: '8px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px' }}>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{sub.label}</span>
                        <span style={{ fontSize: '0.8rem', fontWeight: 600, color: sub.level === 'good' ? 'var(--success-text)' : sub.level === 'average' ? 'var(--warning-text)' : 'var(--error-text)' }}>
                          {sub.score}% ({sub.count})
                        </span>
                      </div>
                      <div style={{ width: '100%', height: '6px', background: 'var(--surface-page)', borderRadius: '999px', overflow: 'hidden' }}>
                        <div style={{
                          width: `${sub.score}%`,
                          height: '100%',
                          background: sub.level === 'good' ? 'var(--success-text)' : sub.level === 'average' ? 'var(--warning-text)' : 'var(--error-text)',
                          borderRadius: '999px',
                          transition: 'width 0.5s ease',
                        }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Plan d'action */}
              <div style={{
                padding: '16px',
                background: weekData[child.id].weakSubjects.length > 0 ? 'var(--warning-bg)' : 'var(--success-bg)',
                borderRadius: 'var(--radius-md)',
                border: `1px solid ${weekData[child.id].weakSubjects.length > 0 ? 'var(--warning-border)' : 'var(--success-border)'}`,
              }}>
                <div style={{ fontSize: '0.9rem', fontWeight: 600, color: weekData[child.id].weakSubjects.length > 0 ? 'var(--warning-text)' : 'var(--success-text)', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  {weekData[child.id].weakSubjects.length > 0 ? '⚠️ خطة تحسين' : '🌟 أحسنت!'}
                </div>
                {weekData[child.id].weakSubjects.length > 0 ? (
                  <ul style={{ margin: 0, padding: '0 16px 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 2 }}>
                    <li><strong>مواد ضعيفة:</strong> {weekData[child.id].weakSubjects.join('، ')}</li>
                    <li>شجع طفلك على حل اختبار واحد في كل مادة ضعيفة يومياً</li>
                    <li>راجع الدروس معه قبل البدء بالاختبارات</li>
                    <li>حدد وقتاً يومياً للمراجعة (15-30 دقيقة)</li>
                    <li>كلم معلم الطفل للحصول على دعم إضافي في المواد الضعيفة</li>
                  </ul>
                ) : (
                  <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    {weekData[child.id].averageScore >= 90
                      ? `ممتاز! ${child.name} يحقق نتائج رائعة. استمر في تشجيعه!`
                      : `${child.name} في مستوى جيد. حافظ على هذا المستوى!`}
                  </p>
                )}
              </div>

              {/* Résumé du parent */}
              <p style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)', marginTop: '12px', fontStyle: 'italic' }}>
                {weekData[child.id].totalQuizzes === 1
                  ? `هذا الأسبوع: ${weekData[child.id].totalQuizzes} اختبار (أفضل: ${weekData[child.id].bestScore}%، أدنى: ${weekData[child.id].worstScore}%)`
                  : `هذا الأسبوع: ${weekData[child.id].totalQuizzes} اختبارات (أفضل: ${weekData[child.id].bestScore}%، أدنى: ${weekData[child.id].worstScore}%)`
                }
              </p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
