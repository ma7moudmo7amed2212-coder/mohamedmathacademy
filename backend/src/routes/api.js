
import { Router } from 'express';
import { requireAuth, requireOwner } from '../middleware.js';
import { supabaseFor, supabaseAdmin } from '../supabase.js';

const router = Router();

const clean = (value) =>
  typeof value === 'string' ? value.trim() : value;


// ==========================================
// AUTHENTICATION
// ==========================================

router.get('/me', requireAuth, (req, res) => {
  res.json({
    user: req.user,
    profile: req.profile
  });
});


// ==========================================
// DASHBOARD - OWNER ONLY
// ==========================================

router.get('/dashboard', requireAuth, requireOwner, async (req, res, next) => {
  try {
    const db = req.supabase;

    const [students, groups, bookings, pending, payments] =
      await Promise.all([
        db.from('profiles')
          .select('*', { count: 'exact', head: true })
          .eq('role', 'student')
          .eq('is_active', true),

        db.from('groups')
          .select('*', { count: 'exact', head: true })
          .eq('is_active', true),

        db.from('bookings')
          .select('*', { count: 'exact', head: true }),

        db.from('bookings')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'pending'),

        db.from('payments')
          .select('amount')
          .eq('status', 'paid')
      ]);

    for (const result of [students, groups, bookings, pending, payments]) {
      if (result.error) throw result.error;
    }

    const revenue = (payments.data || []).reduce(
      (sum, row) => sum + Number(row.amount || 0),
      0
    );

    res.json({
      students: students.count || 0,
      groups: groups.count || 0,
      bookings: bookings.count || 0,
      pendingBookings: pending.count || 0,
      revenue
    });

  } catch (error) {
    next(error);
  }
});


// ==========================================
// STUDENTS - OWNER ONLY
// ==========================================

// Get all students
router.get('/students', requireAuth, requireOwner, async (req, res, next) => {
  try {
    const { data, error } = await req.supabase
      .from('profiles')
      .select('id,full_name,phone,grade,role,is_active,created_at')
      .eq('role', 'student')
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json(data);

  } catch (error) {
    next(error);
  }
});


// Add student intake request
router.post('/students', requireAuth, requireOwner, async (req, res, next) => {
  try {
    const { full_name, phone, grade } = req.body;

    if (!clean(full_name) || !clean(phone) || !clean(grade)) {
      return res.status(400).json({
        error: 'الاسم ورقم الهاتف والصف مطلوبون'
      });
    }

    const { data, error } = await req.supabase
      .from('student_intake')
      .insert({
        full_name: clean(full_name),
        phone: clean(phone),
        grade: clean(grade)
      })
      .select()
      .single();

    if (error) throw error;

    res.status(201).json(data);

  } catch (error) {
    next(error);
  }
});


// ==========================================
// CREATE STUDENT ACCOUNT - OWNER ONLY
// ==========================================

router.post(
  '/students/accounts',
  requireAuth,
  requireOwner,
  async (req, res, next) => {
    let userId = null;

    try {
      const { full_name, phone, grade, email, password } = req.body;

      if (
        ![full_name, phone, grade, email, password].every(
          value => typeof value === 'string' && value.trim()
        )
      ) {
        return res.status(400).json({
          error: 'جميع البيانات مطلوبة'
        });
      }

      if (password.length < 8) {
        return res.status(400).json({
          error: 'كلمة المرور يجب ألا تقل عن 8 أحرف'
        });
      }

      const admin = supabaseAdmin();

      // Create Auth user
      const { data, error } = await admin.auth.admin.createUser({
        email: email.trim().toLowerCase(),
        password,
        email_confirm: true,
        user_metadata: {
          full_name: full_name.trim()
        }
      });

      if (error) {
        return res.status(400).json({
          error: error.message
        });
      }

      userId = data.user.id;

      // The database trigger creates the profile automatically.
      // We only update the remaining student information.
      const { data: profile, error: profileError } = await admin
        .from('profiles')
        .update({
          full_name: full_name.trim(),
          phone: phone.trim(),
          grade: grade.trim()
        })
        .eq('id', userId)
        .eq('role', 'student')
        .select('id,full_name,phone,grade,role,is_active')
        .single();

      if (profileError || !profile) {
        const { error: deleteError } =
          await admin.auth.admin.deleteUser(userId);

        if (deleteError) {
          console.error(
            'Failed to delete incomplete student account:',
            deleteError
          );
        }

        return res.status(500).json({
          error: 'تعذر حفظ بيانات الطالب'
        });
      }

      return res.status(201).json({
        message: 'تم إنشاء حساب الطالب بنجاح',
        student: profile
      });

    } catch (error) {
      // Roll back the Auth user if an unexpected error occurs
      if (userId) {
        try {
          const admin = supabaseAdmin();
          await admin.auth.admin.deleteUser(userId);
        } catch (deleteError) {
          console.error('Student account rollback failed:', deleteError);
        }
      }

      next(error);
    }
  }
);


// ==========================================
// GROUPS - OWNER ONLY
// ==========================================

router.get('/groups', requireAuth, requireOwner, async (req, res, next) => {
  try {
    const { data, error } = await req.supabase
      .from('groups')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json(data);

  } catch (error) {
    next(error);
  }
});


router.post('/groups', requireAuth, requireOwner, async (req, res, next) => {
  try {
    const {
      name,
      grade,
      day_of_week,
      start_time,
      end_time,
      capacity,
      price,
      location
    } = req.body;

    if (
      ![name, grade, day_of_week, start_time, end_time].every(v => clean(v)) ||
      !Number.isInteger(Number(capacity)) ||
      Number(capacity) < 1 ||
      !Number.isFinite(Number(price)) ||
      Number(price) < 0
    ) {
      return res.status(400).json({
        error: 'راجع بيانات المجموعة'
      });
    }

    const { data, error } = await req.supabase
      .from('groups')
      .insert({
        name: clean(name),
        grade: clean(grade),
        day_of_week,
        start_time,
        end_time,
        capacity: Number(capacity),
        price: Number(price),
        location: clean(location || '')
      })
      .select()
      .single();

    if (error) throw error;

    res.status(201).json(data);

  } catch (error) {
    next(error);
  }
});


// ==========================================
// BOOKINGS - OWNER ONLY
// ==========================================

router.get('/bookings', requireAuth, requireOwner, async (req, res, next) => {
  try {
    const { data, error } = await req.supabase
      .from('bookings')
      .select('*, groups(name,grade)')
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json(data);

  } catch (error) {
    next(error);
  }
});


router.patch(
  '/bookings/:id/status',
  requireAuth,
  requireOwner,
  async (req, res, next) => {
    try {
      const allowed = [
        'pending',
        'reviewing',
        'approved',
        'rejected',
        'alternative'
      ];

      if (!allowed.includes(req.body.status)) {
        return res.status(400).json({
          error: 'حالة الحجز غير صحيحة'
        });
      }

      const { data, error } = await req.supabase
        .from('bookings')
        .update({
          status: req.body.status,
          reviewed_at: new Date().toISOString()
        })
        .eq('id', req.params.id)
        .select()
        .single();

      if (error) throw error;

      res.json(data);

    } catch (error) {
      next(error);
    }
  }
);


// ==========================================
// PUBLIC GROUPS
// ==========================================

router.get('/public/groups', async (req, res, next) => {
  try {
    req.supabase = supabaseFor();

    const { data, error } = await req.supabase
      .from('groups')
      .select('id,name,grade,day_of_week,start_time,end_time,capacity,location')
      .eq('is_active', true);

    if (error) throw error;

    res.json(data);

  } catch (error) {
    next(error);
  }
});


// ==========================================
// PUBLIC BOOKINGS
// ==========================================

router.post('/public/bookings', async (req, res, next) => {
  try {
    req.supabase = supabaseFor();

    const { student_name, phone, grade, group_id, notes } = req.body;

    if (![student_name, phone, grade].every(v => clean(v))) {
      return res.status(400).json({
        error: 'الاسم ورقم الهاتف والصف مطلوبون'
      });
    }

    const { data, error } = await req.supabase
      .from('bookings')
      .insert({
        student_name: clean(student_name),
        phone: clean(phone),
        grade: clean(grade),
        group_id: group_id || null,
        notes: clean(notes || '')
      })
      .select('id,status')
      .single();

    if (error) throw error;

    res.status(201).json({
      message: 'تم إرسال طلب الحجز بنجاح',
      booking: data
    });

  } catch (error) {
    next(error);
  }
});


export default router;