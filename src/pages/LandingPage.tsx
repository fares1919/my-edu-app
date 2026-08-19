import { useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  Puzzle,
  BookOpen,
  TrendingUp,
  BarChart3,
  Shield,
  Users,
  Star,
} from '../components/ui/Icons';
import '../styles/animations.css';

/* ─── Types ─────────────────────────────────────── */
interface Feature {
  Icon: React.ComponentType<{ size?: number; className?: string }>;
  title: string;
  desc: string;
  bento?: {
    rowSpan?: number;
    colSpan?: number;
  };
}

/* ─── Data ──────────────────────────────────────── */
const features: Feature[] = [
  {
    Icon: Puzzle,
    title: 'اختبارات تفاعلية',
    desc: 'أسئلة متنوعة مع تصحيح فوري وشرح لكل إجابة',
    bento: { rowSpan: 2 },
  },
  {
    Icon: BookOpen,
    title: 'متعدد المستويات',
    desc: 'يناسب جميع المستويات من الابتدائي إلى الثانوي',
  },
  {
    Icon: TrendingUp,
    title: 'تتبع التقدم',
    desc: 'إحصائيات مفصلة لمتابعة التحسن يوماً بعد يوم',
  },
  {
    Icon: BarChart3,
    title: 'تقارير للأهل',
    desc: 'تقارير دورية لأولياء الأمور لمتابعة أداء الأبناء',
    bento: { colSpan: 2 },
  },
  {
    Icon: Shield,
    title: 'بيئة آمنة',
    desc: 'منصة تعليمية آمنة ومراقبة بالكامل',
  },
  {
    Icon: Users,
    title: 'متابعة الأبناء',
    desc: 'أولياء الأمور يتابعون التقدم لحظة بلحظة',
  },
];

/* ─── Sub‑components ────────────────────────────── */

function BentoCard({
  Icon,
  title,
  desc,
  className = '',
  style,
}: Feature & { className?: string; style?: React.CSSProperties }) {
  return (
    <div
      className={className}
      style={{
        background: 'var(--surface-card)',
        border: '1px solid var(--border-default)',
        borderRadius: '20px',
        padding: '32px 28px',
        display: 'flex',
        flexDirection: 'column',
        transition: 'transform 0.25s ease, box-shadow 0.3s ease',
        cursor: 'default',
        ...style,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-6px)';
        e.currentTarget.style.boxShadow = '0 12px 40px rgba(0,0,0,0.08)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      <div
        style={{
          width: '48px',
          height: '48px',
          borderRadius: '14px',
          background: 'var(--accent-primary)',
          color: '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '18px',
          flexShrink: 0,
        }}
      >
        <Icon size={24} />
      </div>
      <h3
        style={{
          fontSize: '1.1rem',
          fontWeight: 700,
          color: 'var(--text-primary)',
          margin: '0 0 8px 0',
        }}
      >
        {title}
      </h3>
      <p
        style={{
          fontSize: '0.9rem',
          color: 'var(--text-secondary)',
          margin: 0,
          lineHeight: 1.7,
        }}
      >
        {desc}
      </p>
    </div>
  );
}

/* ─── Main Page ─────────────────────────────────── */

export function LandingPage() {
  const navigate = useNavigate();

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--surface-page)',
        display: 'flex',
        flexDirection: 'column',
        direction: 'rtl',
      }}
    >
      {/* ═══════════════════════════════════════════════
          HERO
          ═══════════════════════════════════════════════ */}
      <section
        style={{
          position: 'relative',
          overflow: 'hidden',
          padding: '80px 24px 100px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          background:
            'linear-gradient(135deg, var(--accent-primary) 0%, #6366f1 50%, #4f46e5 100%)',
        }}
      >
        {/* Decorative orbs */}
        <div
          style={{
            position: 'absolute',
            width: '500px',
            height: '500px',
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.06)',
            top: '-200px',
            left: '-200px',
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            position: 'absolute',
            width: '350px',
            height: '350px',
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.04)',
            bottom: '-120px',
            right: '-100px',
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            position: 'absolute',
            width: '200px',
            height: '200px',
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.03)',
            top: '10%',
            right: '15%',
            pointerEvents: 'none',
          }}
        />

        {/* Logo */}
        <div
          className="stagger-1"
          style={{
            width: '88px',
            height: '88px',
            borderRadius: '24px',
            background: 'rgba(255,255,255,0.15)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            marginBottom: '32px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
          }}
        >
          <GraduationCap size={44} />
        </div>

        {/* Title */}
        <h1
          className="stagger-2"
          style={{
            fontSize: 'clamp(2rem, 5.5vw, 3.2rem)',
            fontWeight: 800,
            color: '#fff',
            margin: '0 0 14px 0',
            lineHeight: 1.3,
            maxWidth: '700px',
            textShadow: '0 2px 12px rgba(0,0,0,0.08)',
          }}
        >
          تطبيق الاختبارات التعليمية
        </h1>

        {/* Subtitle */}
        <p
          className="stagger-3"
          style={{
            fontSize: 'clamp(1rem, 2.5vw, 1.2rem)',
            color: 'rgba(255,255,255,0.85)',
            margin: '0 0 48px 0',
            lineHeight: 1.8,
            maxWidth: '540px',
          }}
        >
          منصة تفاعلية للاختبارات والمذاكرة — صممت لمساعدة التلاميذ على
          التعلم بطريقة ممتعة، مع متابعة دقيقة من الأولياء والمشرفين
        </p>

        {/* CTA Buttons */}
        <div
          className="stagger-4"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '16px',
            justifyContent: 'center',
          }}
        >
          <button
            onClick={() => navigate('/admin/login')}
            style={{
              padding: '16px 36px',
              fontSize: '1.05rem',
              fontWeight: 700,
              border: 'none',
              borderRadius: '14px',
              background: '#fff',
              color: 'var(--accent-primary)',
              cursor: 'pointer',
              transition: 'all 0.25s ease',
              minWidth: '200px',
              boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-3px)';
              e.currentTarget.style.boxShadow = '0 8px 28px rgba(0,0,0,0.2)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.15)';
            }}
          >
            <Shield size={20} />
            دخول المشرف
          </button>

          <button
            onClick={() => navigate('/parent/login')}
            style={{
              padding: '16px 36px',
              fontSize: '1.05rem',
              fontWeight: 700,
              border: '2px solid rgba(255,255,255,0.3)',
              borderRadius: '14px',
              background: 'rgba(255,255,255,0.12)',
              backdropFilter: 'blur(6px)',
              color: '#fff',
              cursor: 'pointer',
              transition: 'all 0.25s ease',
              minWidth: '200px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-3px)';
              e.currentTarget.style.background = 'rgba(255,255,255,0.2)';
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.5)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.background = 'rgba(255,255,255,0.12)';
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.3)';
            }}
          >
            <Users size={20} />
            دخول ولي الأمر
          </button>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════
          FEATURES — Bento Grid
          ═══════════════════════════════════════════════ */}
      <section
        style={{
          padding: '80px 24px 100px',
        }}
      >
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          {/* Section heading */}
          <div style={{ textAlign: 'center', marginBottom: '52px' }}>
            <div
              className="stagger-1"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 18px',
                borderRadius: '100px',
                background: 'var(--accent-primary)',
                color: '#fff',
                fontSize: '0.85rem',
                fontWeight: 600,
                marginBottom: '16px',
              }}
            >
              <Star size={14} />
              مميزات التطبيق
            </div>
            <h2
              className="stagger-2"
              style={{
                fontSize: 'clamp(1.5rem, 3.5vw, 2rem)',
                fontWeight: 800,
                color: 'var(--text-primary)',
                margin: '0 0 12px 0',
              }}
            >
              كل ما تحتاجه لتجربة تعليمية متكاملة
            </h2>
            <p
              className="stagger-3"
              style={{
                fontSize: '1rem',
                color: 'var(--text-tertiary)',
                margin: 0,
                maxWidth: '480px',
                marginInline: 'auto',
              }}
            >
              منصة مصممة بعناية لتجمع بين التعلّم التفاعلي والمتابعة
              الدقيقة
            </p>
          </div>

          {/* Bento Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '20px',
            }}
            className="stagger-4"
          >
            {features.map((f, i) => {
              const rowSpan = f.bento?.rowSpan ?? 1;
              const colSpan = f.bento?.colSpan ?? 1;

              return (
                <div
                  key={f.title}
                  style={{
                    gridColumn: colSpan > 1 ? '1 / -1' : undefined,
                    gridRow: rowSpan > 1 ? `span ${rowSpan}` : undefined,
                  }}
                >
                  <BentoCard
                    Icon={f.Icon}
                    title={f.title}
                    desc={f.desc}
                    style={
                      rowSpan > 1
                        ? { minHeight: '280px' }
                        : colSpan > 1
                          ? {
                              flexDirection: 'row',
                              alignItems: 'center',
                              gap: '24px',
                            }
                          : undefined
                    }
                  />
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════
          CTA
          ═══════════════════════════════════════════════ */}
      <section
        style={{
          padding: '72px 24px',
          textAlign: 'center',
          background: 'var(--surface-card)',
          borderTop: '1px solid var(--border-default)',
          borderBottom: '1px solid var(--border-default)',
        }}
      >
        <div className="stagger-1">
          <h2
            style={{
              fontSize: 'clamp(1.4rem, 3vw, 1.8rem)',
              fontWeight: 800,
              color: 'var(--text-primary)',
              margin: '0 0 10px 0',
            }}
          >
            هل أنت مستعد للبدء؟
          </h2>
          <p
            style={{
              fontSize: '1rem',
              color: 'var(--text-secondary)',
              margin: '0 0 36px 0',
            }}
          >
            اختر دورك للدخول إلى المنصة
          </p>
          <div
            className="stagger-2"
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '16px',
              justifyContent: 'center',
            }}
          >
            <button
              onClick={() => navigate('/admin/login')}
              style={{
                padding: '16px 34px',
                fontSize: '1rem',
                fontWeight: 700,
                border: 'none',
                borderRadius: '12px',
                background: 'var(--accent-primary)',
                color: '#fff',
                cursor: 'pointer',
                transition: 'all 0.25s ease',
                minWidth: '200px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-3px)';
                e.currentTarget.style.boxShadow =
                  '0 8px 24px rgba(0,0,0,0.15)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow =
                  '0 4px 16px rgba(0,0,0,0.1)';
              }}
            >
              <Shield size={20} />
              دخول المشرف
            </button>
            <button
              onClick={() => navigate('/parent/login')}
              style={{
                padding: '16px 34px',
                fontSize: '1rem',
                fontWeight: 700,
                border: '2px solid var(--border-default)',
                borderRadius: '12px',
                background: 'var(--surface-page)',
                color: 'var(--text-primary)',
                cursor: 'pointer',
                transition: 'all 0.25s ease',
                minWidth: '200px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-3px)';
                e.currentTarget.style.borderColor =
                  'var(--accent-primary)';
                e.currentTarget.style.boxShadow =
                  '0 4px 16px rgba(0,0,0,0.06)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.borderColor =
                  'var(--border-default)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <Users size={20} />
              دخول ولي الأمر
            </button>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════
          FOOTER
          ═══════════════════════════════════════════════ */}
      <footer
        style={{
          padding: '32px 24px',
          textAlign: 'center',
          fontSize: '0.875rem',
          color: 'var(--text-tertiary)',
          background: 'var(--surface-page)',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '6px',
          }}
        >
          <p style={{ margin: 0 }}>
            © {new Date().getFullYear()} تطبيق الاختبارات التعليمية — جميع
            الحقوق محفوظة
          </p>
          <p
            style={{
              margin: 0,
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '0.8rem',
              color: 'var(--text-tertiary)',
            }}
          >
            Créé avec{' '}
            <span style={{ color: '#e74c3c', fontSize: '1rem' }}>❤</span>{' '}
            par l'appli DocPrestige
          </p>
        </div>
      </footer>
    </div>
  );
}
