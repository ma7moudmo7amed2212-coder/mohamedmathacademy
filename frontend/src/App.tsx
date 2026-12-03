
import { useEffect, useState } from 'react';
import { Link, Route, Routes, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  CalendarDays,
  GraduationCap,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Phone,
  ShieldCheck,
  Users,
  X
} from 'lucide-react';

import { supabase } from './supabase';
import { api } from './api';

type Profile = {
  id: string;
  full_name: string;
  role: 'owner' | 'student';
  phone?: string | null;
  grade?: string | null;
  is_active?: boolean;
};

// ==========================================
// HEADER
// ==========================================

function Header({
  user,
  onLogout
}: {
  user: Profile | null;
  onLogout: () => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <header className="header">
      <div className="container nav">
        <Link to="/" className="brand">
          <span className="brand-mark">∑</span>
          <span>
            MOHAMED ABDELHAKAM
            <small>MATH ACADEMY</small>
          </span>
        </Link>

        <button
          className="menu-btn"
          onClick={() => setOpen(!open)}
          aria-label="القائمة"
        >
          {open ? <X /> : <Menu />}
        </button>

        <nav className={open ? 'nav-links show' : 'nav-links'}>
          <a href="/#about">عن الأكاديمية</a>
          <a href="/#stages">المراحل</a>
          <a href="/#features">المميزات</a>
          <a href="/#contact">تواصل معنا</a>

          {user ? (
            <>
              <Link
                to="/dashboard"
                className="nav-cta"
                onClick={() => setOpen(false)}
              >
                لوحة التحكم
              </Link>

              <button className="text-button" onClick={onLogout}>
                <LogOut size={16} />
                خروج
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="nav-cta"
              onClick={() => setOpen(false)}
            >
              <LogIn size={16} />
              تسجيل الدخول
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}

// ==========================================
// HOME PAGE
// ==========================================

function Home() {
  const [groups, setGroups] = useState<any[]>([]);

  const [form, setForm] = useState({
    student_name: '',
    phone: '',
    grade: '',
    group_id: '',
    notes: ''
  });

  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<any[]>('/public/groups')
      .then(setGroups)
      .catch(() => {});
  }, []);

  async function book(e: React.FormEvent) {
    e.preventDefault();

    setBusy(true);
    setNotice('');

    try {
      const result = await api<any>('/public/bookings', {
        method: 'POST',
        body: JSON.stringify(form)
      });

      setNotice(result.message);

      setForm({
        student_name: '',
        phone: '',
        grade: '',
        group_id: '',
        notes: ''
      });
    } catch (e: any) {
      setNotice(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <section className="hero">
        <div className="hero-glow" />

        <div className="container hero-grid">
          <div>
            <div className="eyebrow">
              <span />
              منصة تعليمية متكاملة للرياضيات
            </div>

            <h1>
              الرياضيات
              <br />
              <em>بفهم وثقة</em>
            </h1>

            <p className="hero-copy">
              رحلة تعليمية منظمة تساعد أبناءنا على الفهم والتفوق،
              من خلال شرح مبسط ومتابعة مستمرة وخطة تعليمية واضحة.
            </p>

            <div className="hero-actions">
              <a className="btn primary" href="#booking">
                احجز حصتك الآن
              </a>

              <a className="btn ghost" href="#about">
                اكتشف الأكاديمية
              </a>
            </div>

            <div className="hero-stats">
              <div>
                <b>ابتدائي</b>
                <span>تأسيس ومتابعة</span>
              </div>

              <div>
                <b>إعدادي</b>
                <span>فهم وتفوق</span>
              </div>

              <div>
                <b>متابعة</b>
                <span>مستمرة للطلاب</span>
              </div>
            </div>
          </div>

          <div className="hero-card">
            <div className="math-symbol">∑</div>

            <div className="floating-note note-one">
              الفهم أولاً
            </div>

            <div className="floating-note note-two">
              خطوة نحو التفوق
            </div>

            <div className="card-bottom">
              <span>MOHAMED ABDELHAKAM</span>
              <b>MATH ACADEMY</b>
            </div>
          </div>
        </div>
      </section>

      <section id="about" className="section">
        <div className="container split">
          <div>
            <span className="section-tag">من نحن</span>

            <h2>
              تعليم يصنع <em>الفرق</em>
            </h2>

            <p className="muted">
              أكاديمية الأستاذ محمد عبدالحكم تقدم تجربة تعليمية منظمة
              في مادة الرياضيات للمرحلتين الابتدائية والإعدادية،
              مع الاهتمام ببناء الفهم والثقة ومتابعة مستوى كل طالب.
            </p>

            <div className="check-list">
              <p>✓ شرح مبسط يناسب مستوى الطالب</p>
              <p>✓ متابعة الحضور والواجبات والتقييم</p>
              <p>✓ تواصل منظم مع أولياء الأمور</p>
            </div>
          </div>

          <div className="about-panel">
            <div className="panel-icon">
              <GraduationCap size={38} />
            </div>

            <h3>نتعلم لنفهم، ونتدرب لنتفوق</h3>

            <p>
              بيئة تعليمية تشجع على السؤال والمشاركة والتقدم خطوة بخطوة.
            </p>
          </div>
        </div>
      </section>

      <section id="stages" className="section soft">
        <div className="container">
          <div className="section-heading">
            <span className="section-tag">المراحل الدراسية</span>

            <h2>
              مسار تعليمي يناسب <em>كل مرحلة</em>
            </h2>
          </div>

          <div className="cards two">
            <article className="info-card">
              <span className="card-number">01</span>
              <GraduationCap />

              <h3>المرحلة الابتدائية</h3>

              <p>
                تأسيس قوي في المفاهيم والمهارات الحسابية،
                وتنمية التفكير المنطقي وحل المسائل.
              </p>
            </article>

            <article className="info-card">
              <span className="card-number">02</span>
              <BookOpen />

              <h3>المرحلة الإعدادية</h3>

              <p>
                شرح منظم للمناهج، وتدريب على الأفكار والمسائل
                والاستعداد للاختبارات.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section id="features" className="section">
        <div className="container">
          <div className="section-heading">
            <span className="section-tag">لماذا الأكاديمية؟</span>

            <h2>
              كل ما يحتاجه الطالب في <em>مكان واحد</em>
            </h2>
          </div>

          <div className="cards three">
            <article className="feature">
              <BookOpen />
              <h3>محتوى تعليمي</h3>
              <p>مذكرات ومراجعات وواجبات منظمة حسب الصف.</p>
            </article>

            <article className="feature">
              <CalendarDays />
              <h3>مواعيد واضحة</h3>
              <p>مجموعات ومواعيد منظمة مع طلب حجز إلكتروني.</p>
            </article>

            <article className="feature">
              <ShieldCheck />
              <h3>متابعة مستمرة</h3>
              <p>متابعة الحضور والدرجات والتقدم الدراسي.</p>
            </article>
          </div>
        </div>
      </section>

      <section id="booking" className="section booking-section">
        <div className="container booking-grid">
          <div>
            <span className="section-tag">ابدأ رحلتك</span>

            <h2>
              اطلب حجز <em>حصتك</em>
            </h2>

            <p className="muted">
              املأ البيانات التالية وسيتواصل معك فريق الأكاديمية
              لتأكيد الموعد المناسب.
            </p>

            <div className="contact-line">
              <Phone />
              يتم التواصل لتأكيد الطلب قبل اعتماد الحجز.
            </div>
          </div>

          <form className="form-card" onSubmit={book}>
            <h3>طلب حجز جديد</h3>

            <label>
              اسم الطالب
              <input
                required
                value={form.student_name}
                onChange={e =>
                  setForm({
                    ...form,
                    student_name: e.target.value
                  })
                }
                placeholder="اسم الطالب بالكامل"
              />
            </label>

            <label>
              رقم الهاتف
              <input
                required
                inputMode="tel"
                value={form.phone}
                onChange={e =>
                  setForm({
                    ...form,
                    phone: e.target.value
                  })
                }
                placeholder="01xxxxxxxxx"
              />
            </label>

            <label>
              الصف الدراسي
              <select
                required
                value={form.grade}
                onChange={e =>
                  setForm({
                    ...form,
                    grade: e.target.value
                  })
                }
              >
                <option value="">اختر الصف</option>

                {[
                  'الرابع الابتدائي',
                  'الخامس الابتدائي',
                  'السادس الابتدائي',
                  'الأول الإعدادي',
                  'الثاني الإعدادي',
                  'الثالث الإعدادي'
                ].map(x => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>

            <label>
              المجموعة (اختياري)
              <select
                value={form.group_id}
                onChange={e =>
                  setForm({
                    ...form,
                    group_id: e.target.value
                  })
                }
              >
                <option value="">لا يوجد اختيار محدد</option>

                {groups.map(g => (
                  <option key={g.id} value={g.id}>
                    {g.name} – {g.day_of_week} {g.start_time}
                  </option>
                ))}
              </select>
            </label>

            <label>
              ملاحظات
              <textarea
                rows={3}
                value={form.notes}
                onChange={e =>
                  setForm({
                    ...form,
                    notes: e.target.value
                  })
                }
                placeholder="أي تفاصيل إضافية"
              />
            </label>

            {notice && (
              <div className="notice">{notice}</div>
            )}

            <button
              className="btn primary full"
              disabled={busy}
            >
              {busy ? 'جارٍ الإرسال...' : 'إرسال طلب الحجز'}
            </button>
          </form>
        </div>
      </section>

      <footer id="contact">
        <div className="container footer">
          <div className="brand">
            <span className="brand-mark">∑</span>
            <span>
              MOHAMED ABDELHAKAM
              <small>MATH ACADEMY</small>
            </span>
          </div>

          <p>التعلم رحلة، وكل خطوة فيها تصنع فرقاً.</p>

          <span>
            © {new Date().getFullYear()} جميع الحقوق محفوظة
          </span>
        </div>
      </footer>
    </>
  );
}

// ==========================================
// LOGIN - OWNER AND STUDENT
// ==========================================

function Login({
  onLogin
}: {
  onLogin: (p: Profile) => void;
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const nav = useNavigate();

  async function submit(e: React.FormEvent) {
    e.preventDefault();

    if (!supabase) {
      setError('أضف إعدادات Supabase في ملف .env أولاً');
      return;
    }

    setBusy(true);
    setError('');

    try {
      const { error: loginError } =
        await supabase.auth.signInWithPassword({
          email,
          password
        });

      if (loginError) throw loginError;

      const data = await api<{ profile: Profile }>('/me');

      if (
        data.profile.role !== 'owner' &&
        data.profile.role !== 'student'
      ) {
        await supabase.auth.signOut();
        throw new Error('نوع الحساب غير مسموح له بالدخول');
      }

      if (data.profile.is_active === false) {
        await supabase.auth.signOut();

        throw new Error(
          'هذا الحساب غير مفعل، تواصل مع إدارة الأكاديمية'
        );
      }

      onLogin(data.profile);
      nav('/dashboard');

    } catch (e: any) {
      setError(e.message || 'تعذر تسجيل الدخول');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="login-wrap">
      <form className="form-card login-card" onSubmit={submit}>
        <div className="login-logo">∑</div>

        <span className="section-tag">منطقة آمنة</span>

        <h2>
          دخول <em>الأكاديمية</em>
        </h2>

        <p className="muted">
          سجل الدخول للوصول إلى حسابك ولوحة التحكم الخاصة بك.
        </p>

        <label>
          البريد الإلكتروني
          <input
            type="email"
            required
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="name@example.com"
          />
        </label>

        <label>
          كلمة المرور
          <input
            type="password"
            required
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="••••••••"
          />
        </label>

        {error && (
          <div className="error">{error}</div>
        )}

        <button
          className="btn primary full"
          disabled={busy}
        >
          {busy ? 'جارٍ الدخول...' : 'تسجيل الدخول'}
        </button>

        <Link className="back-link" to="/">
          العودة للرئيسية
        </Link>
      </form>
    </main>
  );
}

// ==========================================
// OWNER DASHBOARD
// ==========================================

function Dashboard({
  profile,
  onLogout
}: {
  profile: Profile;
  onLogout: () => void;
}) {
  const [stats, setStats] = useState<any>(null);
  const [students, setStudents] = useState<any[]>([]);
  const [groups, setGroups] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);

  const [tab, setTab] = useState('overview');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const [account, setAccount] = useState({
    full_name: '',
    phone: '',
    grade: '',
    email: '',
    password: ''
  });

  const [student, setStudent] = useState({
    full_name: '',
    phone: '',
    grade: ''
  });

  const [group, setGroup] = useState({
    name: '',
    grade: '',
    day_of_week: 'السبت',
    start_time: '16:00',
    end_time: '18:00',
    capacity: 10,
    price: 0,
    location: ''
  });

  async function load() {
    try {
      const [s, st, g, b] = await Promise.all([
        api('/dashboard'),
        api<any[]>('/students'),
        api<any[]>('/groups'),
        api<any[]>('/bookings')
      ]);

      setStats(s);
      setStudents(st);
      setGroups(g);
      setBookings(b);

    } catch (e: any) {
      setError(e.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function createStudentAccount(e: React.FormEvent) {
    e.preventDefault();

    setBusy(true);
    setError('');

    try {
      const result = await api<any>('/students/accounts', {
        method: 'POST',
        body: JSON.stringify(account)
      });

      setAccount({
        full_name: '',
        phone: '',
        grade: '',
        email: '',
        password: ''
      });

      setError(
        result.message || 'تم إنشاء حساب الطالب بنجاح'
      );

      await load();

    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function addStudent(e: React.FormEvent) {
    e.preventDefault();

    try {
      await api('/students', {
        method: 'POST',
        body: JSON.stringify(student)
      });

      setStudent({
        full_name: '',
        phone: '',
        grade: ''
      });

      setError(
        'تم إرسال بيانات الطالب إلى قائمة التسجيلات الأولية.'
      );

    } catch (e: any) {
      setError(e.message);
    }
  }

  async function addGroup(e: React.FormEvent) {
    e.preventDefault();

    try {
      await api('/groups', {
        method: 'POST',
        body: JSON.stringify(group)
      });

      setGroup({
        ...group,
        name: '',
        location: ''
      });

      setError('تم إنشاء المجموعة بنجاح');

      await load();

    } catch (e: any) {
      setError(e.message);
    }
  }

  async function changeStatus(id: string, status: string) {
    try {
      await api(`/bookings/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });

      await load();

    } catch (e: any) {
      setError(e.message);
    }
  }

  const nav = [
    ['overview', 'نظرة عامة', LayoutDashboard],
    ['students', 'الطلاب', Users],
    ['groups', 'المجموعات', GraduationCap],
    ['bookings', 'الحجوزات', CalendarDays]
  ] as const;

  return (
    <main className="dashboard">
      <aside className="sidebar">
        <Link to="/" className="brand side-brand">
          <span className="brand-mark">∑</span>

          <span>
            MOHAMED ABDELHAKAM
            <small>MATH ACADEMY</small>
          </span>
        </Link>

        <div className="side-user">
          <div className="avatar">م</div>

          <div>
            <b>{profile.full_name || 'المالك'}</b>
            <small>مدير الأكاديمية</small>
          </div>
        </div>

        {nav.map(([id, label, Icon]) => (
          <button
            key={id}
            className={
              tab === id
                ? 'side-link active'
                : 'side-link'
            }
            onClick={() => setTab(id)}
          >
            <Icon size={18} />
            {label}
          </button>
        ))}

        <button
          className="side-link logout"
          onClick={onLogout}
        >
          <LogOut size={18} />
          تسجيل الخروج
        </button>
      </aside>

      <section className="dash-content">
        <div className="dash-top">
          <div>
            <span className="section-tag">لوحة الإدارة</span>

            <h1>
              مرحباً، {profile.full_name || 'أستاذ محمد'}
            </h1>

            <p className="muted">
              إليك ملخص نشاط الأكاديمية.
            </p>
          </div>

          <Link to="/" className="btn ghost">
            عرض الموقع
          </Link>
        </div>

        {error && (
          <div
            className="notice dismiss"
            onClick={() => setError('')}
          >
            {error}　×
          </div>
        )}

        {tab === 'overview' && (
          <>
            <div className="stat-grid">
              {[
                ['الطلاب النشطون', stats?.students ?? '—', Users],
                ['المجموعات', stats?.groups ?? '—', GraduationCap],
                ['طلبات الحجز', stats?.bookings ?? '—', CalendarDays],
                ['طلبات معلقة', stats?.pendingBookings ?? '—', BookOpen]
              ].map(([label, value, Icon]: any) => (
                <div className="stat-card" key={label}>
                  <span>{label}</span>
                  <Icon />
                  <b>{value}</b>
                </div>
              ))}
            </div>

            <div className="panel">
              <div className="panel-head">
                <h3>أحدث طلبات الحجز</h3>

                <button onClick={() => setTab('bookings')}>
                  عرض الكل
                </button>
              </div>

              <BookingTable
                bookings={bookings.slice(0, 5)}
                changeStatus={changeStatus}
              />
            </div>

            <div className="revenue-card">
              <span>إجمالي المدفوعات المسجلة</span>

              <b>
                {Number(stats?.revenue || 0).toLocaleString('ar-EG')} ج.م
              </b>

              <small>
                يتم احتساب المدفوعات التي تم تسجيلها كمدفوعة فقط.
              </small>
            </div>
          </>
        )}

        {tab === 'students' && (
          <>
            <div className="panel">
              <h3>إنشاء حساب طالب جديد</h3>

              <p className="muted">
                أنشئ حساب دخول للطالب ليتمكن من استخدام المنصة.
              </p>

              <form
                className="grid-form"
                onSubmit={createStudentAccount}
              >
                <input
                  required
                  placeholder="اسم الطالب بالكامل"
                  value={account.full_name}
                  onChange={e =>
                    setAccount({
                      ...account,
                      full_name: e.target.value
                    })
                  }
                />

                <input
                  required
                  type="tel"
                  placeholder="رقم الهاتف"
                  value={account.phone}
                  onChange={e =>
                    setAccount({
                      ...account,
                      phone: e.target.value
                    })
                  }
                />

                <select
                  required
                  value={account.grade}
                  onChange={e =>
                    setAccount({
                      ...account,
                      grade: e.target.value
                    })
                  }
                >
                  <option value="">اختر الصف الدراسي</option>

                  {[
                    'الرابع الابتدائي',
                    'الخامس الابتدائي',
                    'السادس الابتدائي',
                    'الأول الإعدادي',
                    'الثاني الإعدادي',
                    'الثالث الإعدادي'
                  ].map(x => (
                    <option key={x} value={x}>
                      {x}
                    </option>
                  ))}
                </select>

                <input
                  required
                  type="email"
                  placeholder="البريد الإلكتروني"
                  value={account.email}
                  onChange={e =>
                    setAccount({
                      ...account,
                      email: e.target.value
                    })
                  }
                />

                <input
                  required
                  type="password"
                  minLength={8}
                  placeholder="كلمة المرور"
                  value={account.password}
                  onChange={e =>
                    setAccount({
                      ...account,
                      password: e.target.value
                    })
                  }
                />

                <button
                  className="btn primary"
                  disabled={busy}
                >
                  {busy
                    ? 'جارٍ إنشاء الحساب...'
                    : 'إنشاء حساب الطالب'}
                </button>
              </form>
            </div>

            <div className="panel">
              <h3>إضافة طالب إلى التسجيلات الأولية</h3>

              <form
                className="inline-form"
                onSubmit={addStudent}
              >
                <input
                  required
                  placeholder="اسم الطالب"
                  value={student.full_name}
                  onChange={e =>
                    setStudent({
                      ...student,
                      full_name: e.target.value
                    })
                  }
                />

                <input
                  required
                  placeholder="رقم الهاتف"
                  value={student.phone}
                  onChange={e =>
                    setStudent({
                      ...student,
                      phone: e.target.value
                    })
                  }
                />

                <input
                  required
                  placeholder="الصف الدراسي"
                  value={student.grade}
                  onChange={e =>
                    setStudent({
                      ...student,
                      grade: e.target.value
                    })
                  }
                />

                <button className="btn primary">
                  إضافة
                </button>
              </form>
            </div>

            <div className="panel">
              <h3>الطلاب المسجلون بحسابات</h3>

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>الاسم</th>
                      <th>الهاتف</th>
                      <th>الصف</th>
                      <th>الحالة</th>
                    </tr>
                  </thead>

                  <tbody>
                    {students.length ? (
                      students.map(s => (
                        <tr key={s.id}>
                          <td>{s.full_name}</td>
                          <td>{s.phone || '—'}</td>
                          <td>{s.grade || '—'}</td>
                          <td>
                            {s.is_active ? 'نشط' : 'موقوف'}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={4} className="empty">
                          لا يوجد طلاب مسجلون حتى الآن
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {tab === 'groups' && (
          <>
            <div className="panel">
              <h3>إنشاء مجموعة جديدة</h3>

              <form
                className="grid-form"
                onSubmit={addGroup}
              >
                <input
                  required
                  placeholder="اسم المجموعة"
                  value={group.name}
                  onChange={e =>
                    setGroup({
                      ...group,
                      name: e.target.value
                    })
                  }
                />

                <input
                  required
                  placeholder="الصف الدراسي"
                  value={group.grade}
                  onChange={e =>
                    setGroup({
                      ...group,
                      grade: e.target.value
                    })
                  }
                />

                <select
                  value={group.day_of_week}
                  onChange={e =>
                    setGroup({
                      ...group,
                      day_of_week: e.target.value
                    })
                  }
                >
                  {[
                    'السبت',
                    'الأحد',
                    'الإثنين',
                    'الثلاثاء',
                    'الأربعاء',
                    'الخميس',
                    'الجمعة'
                  ].map(d => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>

                <label>
                  من
                  <input
                    type="time"
                    value={group.start_time}
                    onChange={e =>
                      setGroup({
                        ...group,
                        start_time: e.target.value
                      })
                    }
                  />
                </label>

                <label>
                  إلى
                  <input
                    type="time"
                    value={group.end_time}
                    onChange={e =>
                      setGroup({
                        ...group,
                        end_time: e.target.value
                      })
                    }
                  />
                </label>

                <input
                  type="number"
                  min="1"
                  placeholder="السعة"
                  value={group.capacity}
                  onChange={e =>
                    setGroup({
                      ...group,
                      capacity: Number(e.target.value)
                    })
                  }
                />

                <input
                  type="number"
                  min="0"
                  placeholder="السعر"
                  value={group.price}
                  onChange={e =>
                    setGroup({
                      ...group,
                      price: Number(e.target.value)
                    })
                  }
                />

                <input
                  placeholder="مكان الحصة"
                  value={group.location}
                  onChange={e =>
                    setGroup({
                      ...group,
                      location: e.target.value
                    })
                  }
                />

                <button className="btn primary">
                  حفظ المجموعة
                </button>
              </form>
            </div>

            <div className="panel">
              <h3>المجموعات الحالية</h3>

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>المجموعة</th>
                      <th>الصف</th>
                      <th>اليوم</th>
                      <th>الموعد</th>
                      <th>السعة</th>
                      <th>السعر</th>
                    </tr>
                  </thead>

                  <tbody>
                    {groups.map(g => (
                      <tr key={g.id}>
                        <td>{g.name}</td>
                        <td>{g.grade}</td>
                        <td>{g.day_of_week}</td>
                        <td>
                          {g.start_time} - {g.end_time}
                        </td>
                        <td>{g.capacity}</td>
                        <td>{g.price} ج.م</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {tab === 'bookings' && (
          <div className="panel">
            <h3>إدارة طلبات الحجز</h3>

            <BookingTable
              bookings={bookings}
              changeStatus={changeStatus}
            />
          </div>
        )}
      </section>
    </main>
  );
}

// ==========================================
// STUDENT DASHBOARD
// ==========================================

function StudentDashboard({
  profile,
  onLogout
}: {
  profile: Profile;
  onLogout: () => void;
}) {
  return (
    <main className="dashboard">
      <aside className="sidebar">
        <Link to="/" className="brand side-brand">
          <span className="brand-mark">∑</span>

          <span>
            MOHAMED ABDELHAKAM
            <small>MATH ACADEMY</small>
          </span>
        </Link>

        <div className="side-user">
          <div className="avatar">
            {profile.full_name?.charAt(0) || 'ط'}
          </div>

          <div>
            <b>{profile.full_name}</b>
            <small>طالب بالأكاديمية</small>
          </div>
        </div>

        <button
          className="side-link active"
          type="button"
        >
          <LayoutDashboard size={18} />
          الرئيسية
        </button>

        <button
          className="side-link logout"
          onClick={onLogout}
        >
          <LogOut size={18} />
          تسجيل الخروج
        </button>
      </aside>

      <section className="dash-content">
        <div className="dash-top">
          <div>
            <span className="section-tag">لوحة الطالب</span>

            <h1>
              أهلاً بك، {profile.full_name}
            </h1>

            <p className="muted">
              مرحباً بك في أكاديمية الأستاذ محمد عبدالحكم.
            </p>
          </div>

          <Link to="/" className="btn ghost">
            عرض الموقع
          </Link>
        </div>

        <div className="stat-grid">
          <div className="stat-card">
            <span>الصف الدراسي</span>
            <GraduationCap />
            <b>{profile.grade || 'غير محدد'}</b>
          </div>

          <div className="stat-card">
            <span>حالة الحساب</span>
            <ShieldCheck />
            <b>
              {profile.is_active === false ? 'موقوف' : 'نشط'}
            </b>
          </div>

          <div className="stat-card">
            <span>رقم الهاتف</span>
            <Phone />
            <b>{profile.phone || 'غير مسجل'}</b>
          </div>
        </div>

        <div className="panel">
          <h3>بيانات حسابك</h3>

          <div className="table-wrap">
            <table>
              <tbody>
                <tr>
                  <th>الاسم بالكامل</th>
                  <td>{profile.full_name}</td>
                </tr>

                <tr>
                  <th>رقم الهاتف</th>
                  <td>{profile.phone || 'غير مسجل'}</td>
                </tr>

                <tr>
                  <th>الصف الدراسي</th>
                  <td>{profile.grade || 'غير محدد'}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="panel">
          <h3>المحتوى التعليمي</h3>

          <p className="muted">
            سيتم إضافة المذكرات والدروس والواجبات والامتحانات
            والدرجات هنا في المراحل القادمة من بناء المنصة.
          </p>
        </div>
      </section>
    </main>
  );
}

// ==========================================
// BOOKINGS TABLE
// ==========================================

function BookingTable({
  bookings,
  changeStatus
}: {
  bookings: any[];
  changeStatus: (id: string, status: string) => void;
}) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>الطالب</th>
            <th>الهاتف</th>
            <th>الصف</th>
            <th>المجموعة</th>
            <th>الحالة</th>
            <th>الإجراء</th>
          </tr>
        </thead>

        <tbody>
          {bookings.length ? (
            bookings.map(b => (
              <tr key={b.id}>
                <td>{b.student_name}</td>
                <td>{b.phone}</td>
                <td>{b.grade}</td>
                <td>{b.groups?.name || '—'}</td>

                <td>
                  <span className={`status ${b.status}`}>
                    {({
                      pending: 'جديد',
                      reviewing: 'قيد المراجعة',
                      approved: 'مقبول',
                      rejected: 'مرفوض',
                      alternative: 'موعد بديل'
                    } as Record<string, string>)[b.status] || b.status}
                  </span>
                </td>

                <td>
                  <select
                    value={b.status}
                    onChange={e =>
                      changeStatus(b.id, e.target.value)
                    }
                  >
                    <option value="pending">جديد</option>
                    <option value="reviewing">قيد المراجعة</option>
                    <option value="approved">مقبول</option>
                    <option value="rejected">مرفوض</option>
                    <option value="alternative">موعد بديل</option>
                  </select>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={6} className="empty">
                لا توجد طلبات حتى الآن
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

// ==========================================
// MAIN APP
// ==========================================

export default function App() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [checked, setChecked] = useState(false);

  async function loadProfile() {
    if (!supabase) {
      setChecked(true);
      return;
    }

    const { data } = await supabase.auth.getSession();

    if (data.session) {
      try {
        const me = await api<{ profile: Profile }>('/me');

        if (
          me.profile.is_active === false ||
          !['owner', 'student'].includes(me.profile.role)
        ) {
          await supabase.auth.signOut();
          setProfile(null);
        } else {
          setProfile(me.profile);
        }
      } catch {
        await supabase.auth.signOut();
        setProfile(null);
      }
    } else {
      setProfile(null);
    }

    setChecked(true);
  }

  useEffect(() => {
    loadProfile();

    if (!supabase) return;

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange(() => {
      loadProfile();
    });

    return () => subscription.unsubscribe();
  }, []);

  async function logout() {
    await supabase?.auth.signOut();
    setProfile(null);
  }

  if (!checked) {
    return (
      <div className="loading">
        MOHAMED ABDELHAKAM MATH ACADEMY
      </div>
    );
  }

  return (
    <>
      <Header
        user={profile}
        onLogout={logout}
      />

      <Routes>
        <Route
          path="/"
          element={<Home />}
        />

        <Route
          path="/login"
          element={
            profile ? (
              <StudentOrOwnerRedirect profile={profile} />
            ) : (
              <Login onLogin={setProfile} />
            )
          }
        />

        <Route
          path="/dashboard"
          element={
            profile?.role === 'owner' ? (
              <Dashboard
                profile={profile}
                onLogout={logout}
              />
            ) : profile?.role === 'student' ? (
              <StudentDashboard
                profile={profile}
                onLogout={logout}
              />
            ) : (
              <Login onLogin={setProfile} />
            )
          }
        />

        <Route
          path="*"
          element={<Home />}
        />
      </Routes>
    </>
  );
}

// ==========================================
// REDIRECT LOGGED-IN USERS
// ==========================================

function StudentOrOwnerRedirect({
  profile
}: {
  profile: Profile;
}) {
  const nav = useNavigate();

  useEffect(() => {
    nav('/dashboard', { replace: true });
  }, [nav]);

  return (
    <div className="loading">
      جارٍ فتح لوحة التحكم...
    </div>
  );
}
