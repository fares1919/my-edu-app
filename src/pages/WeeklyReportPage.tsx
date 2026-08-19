import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProfilesStore } from '../stores/profiles.store';
import type { Profile } from '../types/profile';
import type { QuizSession } from '../types/session';
import { getLastWeekSessions } from '../services/db/repositories/daily-quiz.repo';
import { ALL_SUBJECTS, SUBJECT_LABELS } from '../constants/subjects';
import type { Subject } from '../types/subject';
import { ROUTES } from '../constants/routes';

/* ── Colour palette for subjects ── */
const SUBJECT_COLORS: Record<string, string> = {
  islamic_education: '#2E7D32',
  arabic_language: '#1565C0',
  french_language: '#6A1B9A',
  english_language: '#E65100',
  mathematics: '#C62828',
  science: '#00838F',
  history_geography: '#4E342E',
  civic_education: '#37474F',
};

/* ── Styles ── */
const styles = {
  page: {
    maxWidth: '210mm' as const,
    margin: '0 auto',
    padding: '20px 24px 40px',
    direction: 'rtl' as const,
  },
  header: {
    textAlign: 'center' as const,
    padding: '32px 0 20px',
    borderBottom: '3px solid var(--accent-primary)',
    marginBottom: '24px',
  },
  title: {
    fontSize: '1.6rem',
    fontWeight: 700,
    color: 'var(--text-primary)',
    margin: '0 0 4px',
  },
  subtitle: {
    fontSize: '0.95rem',
    color: 'var(--text-secondary)',
    margin: 0,
  },
  dateRange: {
    fontSize: '0.85rem',
    color: 'var(--text-tertiary)',
    margin: '2px 0 0',
  },
  summaryGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '12px',
    marginBottom: '24px',
  },
  summaryCard: {
    background: 'var(--surface-card)',
    border: '1px solid var(--border-default)',
    borderRadius: 'var(--radius-lg)',
    padding: '16px',
    textAlign: 'center' as const,
  },
  summaryValue: {
    fontSize: '1.6rem',
    fontWeight: 700,
    color: 'var(--accent-primary)',
    lineHeight: 1.2,
  },
  summaryLabel: {
    fontSize: '0.78rem',
    color: 'var(--text-tertiary)',
    marginTop: '4px',
  },
  sectionTitle: {
    fontSize: '1.1rem',
    fontWeight: 600,
    color: 'var(--text-primary)',
    margin: '0 0 12px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  subjectRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px 0',
    borderBottom: '1px solid var(--border-light)',
  },
  subjectName: {
    minWidth: '120px',
    fontSize: '0.9rem',
    fontWeight: 600,
    color: 'var(--text-primary)',
    flex: 1,
  },
  barTrack: {
    flex: 2,
    height: '10px',
    background: 'var(--surface-card)',
    borderRadius: '999px',
    overflow: 'hidden',
  },
  barFill: (score: number, color: string) => ({
    width: `${score}%`,
    height: '100%',
    background: score >= 75 ? color : score >= 50 ? `${color}AA` : `${color}66`,
    borderRadius: '999px',
    transition: 'width 0.6s ease',
  }),
  scoreLabel: {
    minWidth: '36px',
    fontSize: '0.85rem',
    fontWeight: 700,
    textAlign: 'left' as const,
    color: 'var(--text-primary)',
  },
  actionPlanSection: {
    marginTop: '24px',
    background: 'var(--info-bg)',
    border: '1px solid var(--info-border)',
    borderRadius: 'var(--radius-lg)',
    padding: '20px',
  },
  actionTitle: {
    fontSize: '1rem',
    fontWeight: 600,
    color: 'var(--info-text)',
    margin: '0 0 12px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  actionItem: {
    padding: '10px 0',
    borderBottom: '1px solid var(--info-border)',
    fontSize: '0.9rem',
    color: 'var(--text-primary)',
    lineHeight: 1.6,
  },
  actionItemLast: {
    padding: '10px 0',
    fontSize: '0.9rem',
    color: 'var(--text-primary)',
    lineHeight: 1.6,
  },
  printBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    padding: '10px 20px',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--border-default)',
    background: 'var(--surface-card)',
    color: 'var(--text-primary)',
    fontSize: '0.9rem',
    fontWeight: 600,
    cursor: 'pointer',
    fontFamily: 'var(--font-body)',
  },
  btnRow: {
    display: 'flex',
    gap: '12px',
    justifyContent: 'center',
    marginBottom: '20px',
  },
  footer: {
    marginTop: '32px',
    textAlign: 'center' as const,
    fontSize: '0.78rem',
    color: 'var(--text-tertiary)',
    borderTop: '1px solid var(--border-light)',
    paddingTop: '16px',
  },
};

export function WeeklyReportPage() {
  const navigate = useNavigate();
  const activeProfile = useProfilesStore((s) => s.activeProfile);
  const profiles = useProfilesStore((s) => s.profiles);

  const [children, setChildren] = useState<Profile[]>([]);
  const [weekSessions, setWeekSessions] = useState<Record<string, QuizSession[]>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      // Collect children — all profiles with a level are children
      const kids = profiles.filter(p => !p.parentCode || !p.parentCode.startsWith('PARENT'));
      const childrenList = kids.length > 0 ? kids : profiles;
      setChildren(childrenList);

      const sessionMap: Record<string, QuizSession[]> = {};
      for (const kid of childrenList) {
        const sessions = await getLastWeekSessions(kid.id);
        sessionMap[kid.id] = sessions;
      }
      if (!cancelled) {
        setWeekSessions(sessionMap);
        setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [profiles]);

  // ── Per-child computation ──
  const childData = useMemo(() => {
    return children.map(child => {
      const sessions = weekSessions[child.id] || [];
      const totalQuizzes = sessions.length;
      const daysActive = new Set(sessions.map(s => s.startedAt?.split('T')[0]).filter(Boolean)).size;
      const avgScore = totalQuizzes > 0
        ? Math.round(sessions.reduce((sum, s) => sum + s.score, 0) / totalQuizzes)
        : 0;

      // Per-subject scores
      const subjectScores: Record<string, { total: number; count: number }> = {};
      for (const s of sessions) {
        if (s.subject) {
          if (!subjectScores[s.subject]) subjectScores[s.subject] = { total: 0, count: 0 };
          subjectScores[s.subject].total += s.score;
          subjectScores[s.subject].count += 1;
        }
      }
      const subjectAverages: { subject: Subject; label: string; score: number; color: string }[] = [];
      const weakSubjects: { subject: Subject; label: string; score: number }[] = [];
      for (const [subj, data] of Object.entries(subjectScores)) {
        const avg = Math.round(data.total / data.count);
        const label = SUBJECT_LABELS[subj as Subject] || subj;
        const color = SUBJECT_COLORS[subj as Subject] || '#666';
        subjectAverages.push({ subject: subj as Subject, label, score: avg, color });
        if (avg < 70) {
          weakSubjects.push({ subject: subj as Subject, label, score: avg });
        }
      }
      subjectAverages.sort((a, b) => a.score - b.score); // worst first

      return { child, totalQuizzes, daysActive, avgScore, subjectAverages, weakSubjects };
    });
  }, [children, weekSessions]);

  const weekLabel = (() => {
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const fmt = (d: Date) => `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1).toString().padStart(2, '0')}/${d.getFullYear()}`;
    return `${fmt(weekAgo)} — ${fmt(now)}`;
  })();

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <div style={{ width: 40, height: 40, border: '3px solid var(--accent-primary)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      </div>
    );
  }

  return (
    <div>
      {/* Print/Back buttons (hidden on print) */}
      <div style={styles.btnRow} className="no-print">
        <button style={styles.printBtn} onClick={() => window.print()}>
          🖨️ طباعة / PDF
        </button>
        <button style={styles.printBtn} onClick={() => navigate(ROUTES.CHILD_DASHBOARD)}>
          ← العودة
        </button>
      </div>

      {childData.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '48px 0', color: 'var(--text-tertiary)' }}>
          لا يوجد أطفال لعرض التقرير
        </div>
      ) : (
        childData.map(({ child, totalQuizzes, daysActive, avgScore, subjectAverages, weakSubjects }) => (
          <div key={child.id} style={styles.page}>
            {/* Header */}
            <div style={styles.header}>
              <h1 style={styles.title}>📊 التقرير الأسبوعي</h1>
              <p style={styles.subtitle}>{child.avatar || '👶'} {child.name}</p>
              <p style={styles.dateRange}>{weekLabel}</p>
            </div>

            {/* Summary cards */}
            <div style={styles.summaryGrid}>
              <div style={styles.summaryCard}>
                <div style={styles.summaryValue}>{totalQuizzes}</div>
                <div style={styles.summaryLabel}>اختبارات</div>
              </div>
              <div style={styles.summaryCard}>
                <div style={styles.summaryValue}>{daysActive}</div>
                <div style={styles.summaryLabel}>أيام النشاط</div>
              </div>
              <div style={styles.summaryCard}>
                <div style={{
                  ...styles.summaryValue,
                  color: avgScore >= 70 ? 'var(--success-text)' : avgScore >= 50 ? 'var(--warning-text)' : 'var(--error-text)',
                }}>
                  {avgScore}%
                </div>
                <div style={styles.summaryLabel}>المتوسط العام</div>
              </div>
              <div style={styles.summaryCard}>
                <div style={{
                  ...styles.summaryValue,
                  fontSize: '1rem',
                  color: avgScore >= 70 ? 'var(--success-text)' : avgScore >= 50 ? 'var(--warning-text)' : 'var(--error-text)',
                }}>
                  {avgScore >= 70 ? 'جيد' : avgScore >= 50 ? 'متوسط' : 'ضعيف'}
                </div>
                <div style={styles.summaryLabel}>المستوى</div>
              </div>
            </div>

            {/* Subject breakdown */}
            {subjectAverages.length > 0 && (
              <>
                <h2 style={styles.sectionTitle}>📚 الأداء حسب المواد</h2>
                <div style={{ marginBottom: '24px' }}>
                  {subjectAverages.map(({ subject, label, score, color }) => (
                    <div key={subject} style={styles.subjectRow}>
                      <span style={styles.subjectName}>{label}</span>
                      <div style={styles.barTrack}>
                        <div style={styles.barFill(score, color)} />
                      </div>
                      <span style={styles.scoreLabel}>{score}%</span>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* Action plan */}
            <div style={styles.actionPlanSection}>
              <h3 style={styles.actionTitle}>📋 خطة العمل</h3>
              {weakSubjects.length > 0 ? (
                <>
                  <p style={{ fontSize: '0.85rem', color: 'var(--info-text)', margin: '0 0 12px', opacity: 0.8 }}>
                    يحتاج {child.name} إلى تحسين في المواد التالية:
                  </p>
                  {weakSubjects.map(({ label, score }, idx) => (
                    <div key={idx} style={idx < weakSubjects.length - 1 ? styles.actionItem : styles.actionItemLast}>
                      <strong>{label}</strong> — المعدل {score}% (أقل من 70%)
                      <br />
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        👶 اقتراح: التركيز على حل تمارين إضافية في {label}، ومراجعة الدروس الأساسية.
                      </span>
                    </div>
                  ))}
                  <div style={{ marginTop: '8px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    💡 يُنصح بتخصيص 15 دقيقة يومياً لتحسين هذه المواد.
                  </div>
                </>
              ) : (
                <div style={{ fontSize: '0.9rem', color: 'var(--info-text)', lineHeight: 1.6 }}>
                  🌟 عمل رائع! {child.name} لم يسجل أي نقاط ضعف هذا الأسبوع. استمر بنفس المستوى.
                </div>
              )}
            </div>

            {/* Footer */}
            <div style={styles.footer}>
              تم إنشاء هذا التقرير في {new Date().toLocaleDateString('ar-DZ', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              <br />
              تطبيق الاختبارات التعليمية
            </div>
          </div>
        ))
      )}

      {/* Print CSS */}
      <style>{`
        @media print {
          @page { margin: 15mm; size: A4 portrait; }
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .no-print { display: none !important; }
        }
      `}</style>
    </div>
  );
}
