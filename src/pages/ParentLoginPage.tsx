import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users } from '../components/ui/Icons';
import { useAuthStore } from '../stores/auth.store';

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
    background: 'var(--bg-page)',
  } as React.CSSProperties,
  card: {
    width: '100%',
    maxWidth: '420px',
    background: 'var(--surface-card)',
    borderRadius: 'var(--radius-lg, 16px)',
    boxShadow: 'var(--shadow-lg, 0 8px 32px rgba(0,0,0,0.1))',
    padding: '40px 32px',
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
    direction: 'rtl',
  } as React.CSSProperties,
  header: {
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  } as React.CSSProperties,
  icon: {
    width: '56px',
    height: '56px',
    borderRadius: 'var(--radius-full, 50%)',
    background: 'var(--action-primary-bg, #3b82f6)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto',
  },
  title: {
    fontSize: '1.5rem',
    fontWeight: 700,
    color: 'var(--text-primary)',
    margin: 0,
  } as React.CSSProperties,
  subtitle: {
    fontSize: '0.875rem',
    color: 'var(--text-tertiary)',
    margin: 0,
  } as React.CSSProperties,
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  } as React.CSSProperties,
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  } as React.CSSProperties,
  label: {
    fontSize: '0.875rem',
    fontWeight: 500,
    color: 'var(--text-secondary)',
  } as React.CSSProperties,
  input: {
    width: '100%',
    padding: '12px 16px',
    fontSize: '1rem',
    borderRadius: 'var(--radius-md, 8px)',
    border: '1px solid var(--border-light, #d1d5db)',
    background: 'var(--surface-input, #fff)',
    color: 'var(--text-primary)',
    outline: 'none',
    transition: 'border-color 0.15s ease',
    boxSizing: 'border-box',
    textAlign: 'right',
  } as React.CSSProperties,
  inputCode: {
    width: '100%',
    padding: '12px 16px',
    fontSize: '1.25rem',
    fontWeight: 600,
    letterSpacing: '4px',
    textAlign: 'center',
    direction: 'ltr',
    borderRadius: 'var(--radius-md, 8px)',
    border: '1px solid var(--border-light, #d1d5db)',
    background: 'var(--surface-input, #fff)',
    color: 'var(--text-primary)',
    outline: 'none',
    transition: 'border-color 0.15s ease',
    boxSizing: 'border-box',
  } as React.CSSProperties,
  error: {
    backgroundColor: 'var(--error-bg, #fef2f2)',
    color: 'var(--error-text, #dc2626)',
    fontSize: '0.875rem',
    padding: '10px 14px',
    borderRadius: 'var(--radius-md, 8px)',
    border: '1px solid var(--error-border, #fecaca)',
    textAlign: 'center',
  } as React.CSSProperties,
  submitBtn: {
    width: '100%',
    padding: '14px',
    fontSize: '1rem',
    fontWeight: 600,
    border: 'none',
    borderRadius: 'var(--radius-md, 8px)',
    background: 'var(--accent-primary, #4f46e5)',
    color: '#fff',
    cursor: 'pointer',
    transition: 'opacity 0.15s ease',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
  } as React.CSSProperties,
  submitBtnDisabled: {
    opacity: 0.6,
    cursor: 'not-allowed',
  } as React.CSSProperties,
  footer: {
    textAlign: 'center',
    fontSize: '0.875rem',
  } as React.CSSProperties,
  link: {
    color: 'var(--accent-primary, #4f46e5)',
    textDecoration: 'none',
    fontWeight: 500,
    cursor: 'pointer',
  } as React.CSSProperties,
  spinner: {
    width: '18px',
    height: '18px',
    border: '2px solid rgba(255,255,255,0.3)',
    borderTopColor: '#fff',
    borderRadius: '50%',
    animation: 'spin 0.6s linear infinite',
  } as React.CSSProperties,
};

export function ParentLoginPage() {
  const navigate = useNavigate();
  const { loginParent, isLoading } = useAuthStore();
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmedName = name.trim();
    const trimmedCode = code.trim().toUpperCase();

    if (!trimmedName) {
      setError('يرجى إدخال اسم ولي الأمر');
      return;
    }

    if (trimmedCode.length !== 6) {
      setError('يرجى إدخال الرمز المكون من 6 أحرف');
      return;
    }

    const result = await loginParent(trimmedName, trimmedCode);
    if (result.success) {
      navigate('/parent/dashboard');
    } else {
      setError(result.error || 'رمز غير صالح. تحقق من الرمز وحاول مرة أخرى.');
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.icon}><Users size={24} color="#fff" /></div>
          <h1 style={styles.title}>تسجيل دخول ولي الأمر</h1>
          <p style={styles.subtitle}>أدخل اسمك ورمز العائلة للوصول إلى لوحة التحكم</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={styles.form}>
          {/* Name field */}
          <div style={styles.field}>
            <label style={styles.label}>الاسم</label>
            <input
              type="text"
              value={name}
              onChange={(e) => { setError(''); setName(e.target.value); }}
              placeholder="مثال: أحمد علي"
              style={styles.input}
              autoComplete="name"
              disabled={isLoading}
            />
          </div>

          {/* Code field */}
          <div style={styles.field}>
            <label style={styles.label}>رمز العائلة (6 أحرف)</label>
            <input
              type="text"
              value={code}
              onChange={(e) => {
                setError('');
                // Allow only alphanumeric, max 6 chars
                const val = e.target.value.replace(/[^a-zA-Z0-9]/g, '').slice(0, 6);
                setCode(val);
              }}
              placeholder="XXXXXX"
              style={styles.inputCode}
              autoComplete="off"
              disabled={isLoading}
              maxLength={6}
            />
          </div>

          {/* Error */}
          {error && <div style={styles.error}>{error}</div>}

          {/* Submit */}
          <button
            type="submit"
            disabled={isLoading}
            style={{
              ...styles.submitBtn,
              ...(isLoading ? styles.submitBtnDisabled : {}),
            }}
          >
            {isLoading ? (
              <>
                <div style={styles.spinner} />
                جاري التحقق...
              </>
            ) : (
              'دخول'
            )}
          </button>
        </form>

        {/* Footer link */}
        <div style={styles.footer}>
          <span style={{ color: 'var(--text-tertiary)' }}>العودة إلى </span>
          <span
            style={styles.link}
            onClick={() => navigate('/')}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === 'Enter') navigate('/'); }}
          >
            الصفحة الرئيسية
          </span>
        </div>
      </div>
    </div>
  );
}
