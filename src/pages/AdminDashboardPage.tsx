import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/auth.store';
import { useParentsStore } from '../stores/parents.store';
import {
  Users,
  User,
  Shield,
  Plus,
  Trash2,
  LogOut,
  Check,
  X,
  Clipboard,
  Calendar,
  Settings,
} from '../components/ui/Icons';

/* ───────────────────────────────────────────────
   Types
   ─────────────────────────────────────────────── */
interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: number;
  accent: string;
  delay: number;
}

function StatCard({ icon, label, value, accent, delay }: StatCardProps) {
  return (
    <div
      className={`stagger-${delay}`}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '14px',
        padding: '18px 20px',
        borderRadius: 'var(--radius-lg)',
        background: 'var(--surface-card)',
        boxShadow: 'var(--card-shadow)',
        border: '1px solid var(--border-light)',
        flex: '1 1 180px',
        minWidth: 0,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 44,
          height: 44,
          borderRadius: 'var(--radius-md)',
          background: accent,
          color: '#fff',
          flexShrink: 0,
        }}
      >
        {icon}
      </div>
      <div style={{ minWidth: 0 }}>
        <p
          style={{
            margin: 0,
            fontSize: '0.75rem',
            fontWeight: 500,
            color: 'var(--text-tertiary)',
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
          }}
        >
          {label}
        </p>
        <p
          style={{
            margin: '2px 0 0',
            fontSize: '1.5rem',
            fontWeight: 700,
            color: 'var(--text-primary)',
            lineHeight: 1.2,
          }}
        >
          {value}
        </p>
      </div>
    </div>
  );
}

/* ───────────────────────────────────────────────
   Status Badge
   ─────────────────────────────────────────────── */
interface BadgeProps {
  active: boolean;
}

function StatusBadge({ active }: BadgeProps) {
  const isActive = active;
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '5px',
        padding: '4px 10px',
        borderRadius: 'var(--radius-full)',
        fontSize: '0.75rem',
        fontWeight: 600,
        background: isActive
          ? 'color-mix(in srgb, var(--success-text) 12%, transparent)'
          : 'color-mix(in srgb, var(--error-text) 12%, transparent)',
        color: isActive ? 'var(--success-text)' : 'var(--error-text)',
        border: `1px solid ${
          isActive
            ? 'color-mix(in srgb, var(--success-text) 25%, transparent)'
            : 'color-mix(in srgb, var(--error-text) 25%, transparent)'
        }`,
      }}
    >
      {isActive ? <Check size={12} /> : <X size={12} />}
      {isActive ? 'نشط' : 'موقف'}
    </span>
  );
}

/* ───────────────────────────────────────────────
   Parent Card (mobile responsive)
   ─────────────────────────────────────────────── */
interface ParentCardProps {
  parent: {
    id: string;
    name: string;
    code: string;
    isActive: boolean;
    createdAt: string;
  };
  onToggle: (id: string) => void;
  onDelete: (id: string, name: string) => void;
  delay: number;
}

function ParentCard({ parent, onToggle, onDelete, delay }: ParentCardProps) {
  return (
    <div
      className={`stagger-${delay}`}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        padding: '16px',
        borderRadius: 'var(--radius-lg)',
        background: 'var(--surface-card)',
        border: '1px solid var(--border-light)',
        boxShadow: 'var(--card-shadow)',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-2px)';
        e.currentTarget.style.boxShadow = 'var(--shadow-md, 0 4px 12px rgba(0,0,0,0.08))';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = '';
        e.currentTarget.style.boxShadow = 'var(--card-shadow)';
      }}
    >
      {/* Row 1: Name + Status */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 36,
              height: 36,
              borderRadius: 'var(--radius-md)',
              background: 'var(--accent-subtle, color-mix(in srgb, var(--accent-primary) 10%, transparent))',
              color: 'var(--accent-primary)',
              flexShrink: 0,
            }}
          >
            <User size={18} />
          </div>
          <span
            style={{
              fontSize: '0.95rem',
              fontWeight: 600,
              color: 'var(--text-primary)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {parent.name}
          </span>
        </div>
        <StatusBadge active={parent.isActive} />
      </div>

      {/* Row 2: Code + Date */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Shield size={14} style={{ color: 'var(--text-tertiary)' }} />
          <span
            style={{
              fontFamily: 'monospace',
              fontSize: '0.8125rem',
              color: 'var(--accent-primary)',
              fontWeight: 600,
              direction: 'ltr',
              display: 'inline-block',
            }}
          >
            {parent.code}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Calendar size={14} style={{ color: 'var(--text-tertiary)' }} />
          <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
            {new Date(parent.createdAt).toLocaleDateString('ar-SA', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            })}
          </span>
        </div>
      </div>

      {/* Row 3: Actions */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          paddingTop: '8px',
          borderTop: '1px solid var(--border-light)',
        }}
      >
        <button
          title={parent.isActive ? 'تعطيل' : 'تفعيل'}
          onClick={() => onToggle(parent.id)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            padding: '6px 12px',
            borderRadius: 'var(--radius-sm)',
            border: `1px solid ${
              parent.isActive
                ? 'color-mix(in srgb, var(--warning-text) 30%, transparent)'
                : 'color-mix(in srgb, var(--success-text) 30%, transparent)'
            }`,
            background: 'transparent',
            color: parent.isActive ? 'var(--warning-text)' : 'var(--success-text)',
            fontSize: '0.75rem',
            fontWeight: 500,
            cursor: 'pointer',
            transition: 'all 0.15s ease',
          }}
        >
          {parent.isActive ? <X size={13} /> : <Check size={13} />}
          {parent.isActive ? 'تعطيل' : 'تفعيل'}
        </button>
        <button
          title="حذف"
          onClick={() => onDelete(parent.id, parent.name)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            padding: '6px 12px',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid color-mix(in srgb, var(--error-text) 30%, transparent)',
            background: 'transparent',
            color: 'var(--error-text)',
            fontSize: '0.75rem',
            fontWeight: 500,
            cursor: 'pointer',
            transition: 'all 0.15s ease',
          }}
        >
          <Trash2 size={13} />
          حذف
        </button>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   AdminDashboardPage
   ═══════════════════════════════════════════════ */
export function AdminDashboardPage() {
  const navigate = useNavigate();
  const adminSession = useAuthStore((s) => s.adminSession);
  const logoutAdmin = useAuthStore((s) => s.logoutAdmin);

  const parents = useParentsStore((s) => s.parents);
  const isLoading = useParentsStore((s) => s.isLoading);
  const loadParents = useParentsStore((s) => s.loadParents);
  const createParent = useParentsStore((s) => s.createParent);
  const toggleParentActive = useParentsStore((s) => s.toggleParentActive);
  const deleteParent = useParentsStore((s) => s.deleteParent);

  const [newParentName, setNewParentName] = useState('');
  const [createdParent, setCreatedParent] = useState<{ name: string; code: string } | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  // Redirect if not admin
  useEffect(() => {
    if (!adminSession) {
      navigate('/admin/login', { replace: true });
    }
  }, [adminSession, navigate]);

  // Load parents on mount
  useEffect(() => {
    if (adminSession) {
      loadParents();
    }
  }, [adminSession, loadParents]);

  if (!adminSession) {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          background: 'var(--surface-page)',
        }}
      >
        <p style={{ color: 'var(--text-secondary)' }}>جاري التحقق من الجلسة...</p>
      </div>
    );
  }

  const handleCreateParent = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = newParentName.trim();
    if (!name) return;

    setIsCreating(true);
    setCreateError(null);
    try {
      const parent = await createParent(name);
      setCreatedParent({ name: parent.name, code: parent.code });
      setNewParentName('');
    } catch (err) {
      setCreateError('فشل إنشاء الحساب. حاول مرة أخرى.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleLogout = () => {
    logoutAdmin();
    navigate('/admin/login', { replace: true });
  };

  const handleDeleteParent = async (id: string, name: string) => {
    if (!window.confirm(`هل أنت متأكد من حذف حساب "${name}"؟`)) return;
    await deleteParent(id);
  };

  const activeParents = parents.filter((p) => p.isActive).length;
  const inactiveParents = parents.filter((p) => !p.isActive).length;

  return (
    <div
      style={{
        maxWidth: '960px',
        margin: '0 auto',
        padding: '24px 16px 60px',
        display: 'flex',
        flexDirection: 'column',
        gap: '24px',
        direction: 'rtl',
      }}
    >
      {/* ─── Top Bar ─────────────────────────────── */}
      <div
        className="stagger-1"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <div>
          <h1
            style={{
              fontSize: 'clamp(1.25rem, 4vw, 1.625rem)',
              fontWeight: 700,
              color: 'var(--text-primary)',
              margin: 0,
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            <Shield size={26} style={{ color: 'var(--accent-primary)' }} />
            لوحة تحكم المشرف
          </h1>
          <p
            style={{
              fontSize: '0.875rem',
              color: 'var(--text-tertiary)',
              margin: '6px 0 0 38px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <User size={14} style={{ color: 'var(--text-tertiary)' }} />
            مرحباً،{' '}
            <strong style={{ color: 'var(--text-primary)' }}>{adminSession.username}</strong>
          </p>
        </div>
        <button
          className="btn btn-ghost"
          onClick={handleLogout}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '8px 16px',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-default)',
            background: 'transparent',
            color: 'var(--error-text)',
            fontSize: '0.875rem',
            fontWeight: 500,
            cursor: 'pointer',
            transition: 'all 0.2s ease',
          }}
        >
          <LogOut size={16} />
          تسجيل الخروج
        </button>
      </div>

      {/* ─── Stats Cards ─────────────────────────── */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <StatCard
          icon={<Users size={20} />}
          label="إجمالي الأولياء"
          value={parents.length}
          accent="linear-gradient(135deg, #6366f1, #8b5cf6)"
          delay={2}
        />
        <StatCard
          icon={<Check size={20} />}
          label="نشط"
          value={activeParents}
          accent="linear-gradient(135deg, #22c55e, #16a34a)"
          delay={3}
        />
        <StatCard
          icon={<X size={20} />}
          label="موقف"
          value={inactiveParents}
          accent="linear-gradient(135deg, #ef4444, #dc2626)"
          delay={4}
        />
      </div>

      {/* ─── Create Parent Section ──────────────── */}
      <div
        className="card stagger-2"
        style={{
          padding: '24px',
          background: 'var(--surface-card)',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--card-shadow)',
          border: '1px solid var(--border-light)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '18px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 32,
              height: 32,
              borderRadius: 'var(--radius-sm)',
              background: 'color-mix(in srgb, var(--accent-primary) 12%, transparent)',
              color: 'var(--accent-primary)',
            }}
          >
            <User size={18} />
          </div>
          <h2
            style={{
              fontSize: '1.125rem',
              fontWeight: 600,
              color: 'var(--text-primary)',
              margin: 0,
            }}
          >
            إدارة حسابات الأولياء
          </h2>
        </div>

        <form
          onSubmit={handleCreateParent}
          style={{
            display: 'flex',
            gap: '12px',
            flexWrap: 'wrap',
            alignItems: 'flex-end',
          }}
        >
          <div style={{ flex: '1', minWidth: '200px' }}>
            <label
              className="label"
              style={{
                display: 'block',
                fontSize: '0.8125rem',
                fontWeight: 500,
                color: 'var(--text-secondary)',
                marginBottom: '6px',
              }}
            >
              اسم ولي الأمر الجديد
            </label>
            <input
              className="input"
              type="text"
              value={newParentName}
              onChange={(e) => setNewParentName(e.target.value)}
              placeholder="أدخل اسم ولي الأمر"
              disabled={isCreating}
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-default)',
                background: 'var(--surface-page)',
                color: 'var(--text-primary)',
                fontSize: '0.95rem',
                outline: 'none',
                boxSizing: 'border-box',
                transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = 'var(--accent-primary)';
                e.currentTarget.style.boxShadow = 'var(--focus-ring)';
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-default)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            />
          </div>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={isCreating || !newParentName.trim()}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '10px 24px',
              borderRadius: 'var(--radius-md)',
              border: 'none',
              background:
                isCreating || !newParentName.trim()
                  ? 'var(--action-primary-disabled)'
                  : 'var(--action-primary-bg)',
              color: 'var(--action-primary-text)',
              fontSize: '0.95rem',
              fontWeight: 600,
              cursor:
                isCreating || !newParentName.trim() ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s ease',
              whiteSpace: 'nowrap',
            }}
          >
            {isCreating ? (
              <>
                <span
                  style={{
                    width: '14px',
                    height: '14px',
                    border: '2px solid var(--action-primary-text)',
                    borderTopColor: 'transparent',
                    borderRadius: '50%',
                    animation: 'spin 0.8s linear infinite',
                    display: 'inline-block',
                  }}
                />
                جاري الإنشاء...
              </>
            ) : (
              <>
                <Plus size={18} />
                إنشاء حساب
              </>
            )}
          </button>
        </form>

        {createError && (
          <p
            style={{
              margin: '12px 0 0',
              fontSize: '0.875rem',
              color: 'var(--error-text)',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <X size={14} />
            {createError}
          </p>
        )}
      </div>

      {/* ─── Success: Parent Created ────────────── */}
      {createdParent && (
        <div
          className="card stagger-3"
          style={{
            padding: '24px',
            background: 'color-mix(in srgb, var(--success-text) 8%, transparent)',
            border: '1px solid color-mix(in srgb, var(--success-text) 25%, transparent)',
            borderRadius: 'var(--radius-lg)',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 48,
              height: 48,
              borderRadius: 'var(--radius-full)',
              background: 'color-mix(in srgb, var(--success-text) 15%, transparent)',
              color: 'var(--success-text)',
              margin: '0 auto 12px',
            }}
          >
            <Check size={24} />
          </div>
          <h3
            style={{
              fontSize: '1.125rem',
              fontWeight: 600,
              color: 'var(--success-text)',
              margin: '0 0 4px',
            }}
          >
            تم إنشاء الحساب بنجاح
          </h3>
          <p
            style={{
              fontSize: '0.9rem',
              color: 'var(--text-secondary)',
              margin: '0 0 16px',
            }}
          >
            ولي الأمر <strong>{createdParent.name}</strong>
          </p>
          <div
            style={{
              display: 'inline-block',
              padding: '16px 32px',
              background: 'var(--surface-card)',
              borderRadius: 'var(--radius-md)',
              border: '2px dashed color-mix(in srgb, var(--success-text) 40%, transparent)',
              marginBottom: '16px',
            }}
          >
            <p
              style={{
                fontSize: '0.7rem',
                color: 'var(--text-tertiary)',
                margin: '0 0 6px',
                textTransform: 'uppercase',
                letterSpacing: '1px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
              }}
            >
              <Shield size={13} />
              كود تسجيل الدخول
            </p>
            <p
              style={{
                fontSize: '1.75rem',
                fontWeight: 700,
                color: 'var(--accent-primary)',
                margin: 0,
                fontFamily: 'monospace',
                letterSpacing: '3px',
                direction: 'ltr',
              }}
            >
              {createdParent.code}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => {
                navigator.clipboard.writeText(createdParent.code);
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 14px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-default)',
                background: 'transparent',
                color: 'var(--accent-primary)',
                fontSize: '0.8125rem',
                cursor: 'pointer',
              }}
            >
              <Clipboard size={14} />
              نسخ الكود
            </button>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => setCreatedParent(null)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 14px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-default)',
                background: 'transparent',
                color: 'var(--text-secondary)',
                fontSize: '0.8125rem',
                cursor: 'pointer',
              }}
            >
              <X size={14} />
              إغلاق
            </button>
          </div>
        </div>
      )}

      {/* ─── Parents List ───────────────────────── */}
      <div
        className="card stagger-4"
        style={{
          padding: '24px',
          background: 'var(--surface-card)',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--card-shadow)',
          border: '1px solid var(--border-light)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '18px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 32,
              height: 32,
              borderRadius: 'var(--radius-sm)',
              background: 'color-mix(in srgb, var(--accent-primary) 12%, transparent)',
              color: 'var(--accent-primary)',
            }}
          >
            <Users size={18} />
          </div>
          <h2
            style={{
              fontSize: '1.125rem',
              fontWeight: 600,
              color: 'var(--text-primary)',
              margin: 0,
            }}
          >
            قائمة حسابات الأولياء
          </h2>
          <span
            style={{
              fontSize: '0.8125rem',
              fontWeight: 500,
              color: 'var(--text-tertiary)',
              background: 'var(--surface-page)',
              padding: '2px 10px',
              borderRadius: 'var(--radius-full)',
            }}
          >
            {parents.length}
          </span>
        </div>

        {/* Loading state */}
        {isLoading && parents.length === 0 && (
          <div style={{ textAlign: 'center', padding: '48px 0' }}>
            <div
              style={{
                width: '32px',
                height: '32px',
                border: '3px solid color-mix(in srgb, var(--accent-primary) 25%, transparent)',
                borderTopColor: 'var(--accent-primary)',
                borderRadius: '50%',
                animation: 'spin 0.8s linear infinite',
                margin: '0 auto 12px',
              }}
            />
            <p style={{ fontSize: '0.875rem', color: 'var(--text-tertiary)', margin: 0 }}>
              جاري تحميل البيانات...
            </p>
          </div>
        )}

        {/* Empty state */}
        {!isLoading && parents.length === 0 && (
          <div
            style={{
              textAlign: 'center',
              padding: '48px 20px',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 56,
                height: 56,
                borderRadius: 'var(--radius-full)',
                background: 'color-mix(in srgb, var(--text-tertiary) 10%, transparent)',
                color: 'var(--text-tertiary)',
                margin: '0 auto 14px',
              }}
            >
              <Users size={28} />
            </div>
            <p
              style={{
                fontSize: '0.95rem',
                color: 'var(--text-secondary)',
                margin: 0,
              }}
            >
              لا يوجد حسابات أولياء بعد. قم بإنشاء أول حساب أعلاه.
            </p>
          </div>
        )}

        {/* ─── Desktop table ──────────────────────── */}
        {parents.length > 0 && (
          <>
            {/* Desktop view: table */}
            <div
              className="desktop-table-wrap"
              style={{
                overflowX: 'auto',
                display: 'none', // toggled via media query
              }}
            >
              <table
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  fontSize: '0.875rem',
                }}
              >
                <thead>
                  <tr
                    style={{
                      borderBottom: '2px solid var(--border-default)',
                      color: 'var(--text-tertiary)',
                      fontSize: '0.75rem',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                    }}
                  >
                    <th style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 500 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <User size={14} />
                        الاسم
                      </div>
                    </th>
                    <th style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 500 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Shield size={14} />
                        كود التسجيل
                      </div>
                    </th>
                    <th style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 500 }}>
                      الحالة
                    </th>
                    <th style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 500 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Calendar size={14} />
                        تاريخ الإنشاء
                      </div>
                    </th>
                    <th style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 500 }}>
                      إجراءات
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {parents.map((parent, idx) => (
                    <tr
                      key={parent.id}
                      className={`stagger-${Math.min(idx + 1, 6)}`}
                      style={{
                        borderBottom: '1px solid var(--border-light)',
                        transition: 'background 0.15s ease',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'var(--nav-hover-bg)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'transparent';
                      }}
                    >
                      <td
                        style={{
                          padding: '12px',
                          color: 'var(--text-primary)',
                          fontWeight: 500,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              width: 28,
                              height: 28,
                              borderRadius: 'var(--radius-sm)',
                              background: 'color-mix(in srgb, var(--accent-primary) 10%, transparent)',
                              color: 'var(--accent-primary)',
                              flexShrink: 0,
                            }}
                          >
                            <User size={14} />
                          </div>
                          {parent.name}
                        </div>
                      </td>
                      <td
                        style={{
                          padding: '12px',
                          color: 'var(--text-secondary)',
                          fontFamily: 'monospace',
                          direction: 'ltr',
                          textAlign: 'left',
                          fontSize: '0.8125rem',
                        }}
                      >
                        {parent.code}
                      </td>
                      <td style={{ padding: '12px', textAlign: 'center' }}>
                        <StatusBadge active={parent.isActive} />
                      </td>
                      <td
                        style={{
                          padding: '12px',
                          color: 'var(--text-tertiary)',
                          fontSize: '0.8125rem',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {new Date(parent.createdAt).toLocaleDateString('ar-SA', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </td>
                      <td style={{ padding: '12px', textAlign: 'center' }}>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '6px',
                          }}
                        >
                          <button
                            title={parent.isActive ? 'تعطيل' : 'تفعيل'}
                            onClick={() => toggleParentActive(parent.id)}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              padding: '6px 10px',
                              borderRadius: 'var(--radius-sm)',
                              border: `1px solid ${
                                parent.isActive
                                  ? 'color-mix(in srgb, var(--warning-text) 30%, transparent)'
                                  : 'color-mix(in srgb, var(--success-text) 30%, transparent)'
                              }`,
                              background: 'transparent',
                              color: parent.isActive ? 'var(--warning-text)' : 'var(--success-text)',
                              fontSize: '0.75rem',
                              fontWeight: 500,
                              cursor: 'pointer',
                              transition: 'all 0.15s ease',
                            }}
                          >
                            {parent.isActive ? <X size={13} /> : <Check size={13} />}
                            {parent.isActive ? 'تعطيل' : 'تفعيل'}
                          </button>
                          <button
                            title="حذف"
                            onClick={() => handleDeleteParent(parent.id, parent.name)}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              padding: '6px 10px',
                              borderRadius: 'var(--radius-sm)',
                              border: '1px solid color-mix(in srgb, var(--error-text) 30%, transparent)',
                              background: 'transparent',
                              color: 'var(--error-text)',
                              fontSize: '0.75rem',
                              fontWeight: 500,
                              cursor: 'pointer',
                              transition: 'all 0.15s ease',
                            }}
                          >
                            <Trash2 size={13} />
                            حذف
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile view: cards */}
            <div
              className="mobile-cards-wrap"
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
              }}
            >
              {parents.map((parent, idx) => (
                <ParentCard
                  key={parent.id}
                  parent={parent}
                  onToggle={toggleParentActive}
                  onDelete={handleDeleteParent}
                  delay={Math.min(idx + 1, 6)}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* ─── Responsive styles ───────────────────── */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media (min-width: 768px) {
          .desktop-table-wrap { display: block !important; }
          .mobile-cards-wrap { display: none !important; }
        }
        @media (max-width: 767px) {
          .desktop-table-wrap { display: none !important; }
          .mobile-cards-wrap { display: flex !important; }
        }
      `}} />
    </div>
  );
}
