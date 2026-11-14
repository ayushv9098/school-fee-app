-- Migration: Secure Multi-Tenant RLS & Performance Indexes
-- Generated: 2026-11-13

-- 1. Secure student_attendance Table RLS
ALTER TABLE public.student_attendance ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view all student attendance" ON public.student_attendance;
DROP POLICY IF EXISTS "Users can insert student attendance" ON public.student_attendance;
DROP POLICY IF EXISTS "Users can update student attendance" ON public.student_attendance;
DROP POLICY IF EXISTS "Users can delete student attendance" ON public.student_attendance;
DROP POLICY IF EXISTS "Admin and Staff can manage student_attendance" ON public.student_attendance;
DROP POLICY IF EXISTS "Users can view student_attendance for their school" ON public.student_attendance;
DROP POLICY IF EXISTS "Users can insert student_attendance for their school" ON public.student_attendance;
DROP POLICY IF EXISTS "Users can update student_attendance for their school" ON public.student_attendance;
DROP POLICY IF EXISTS "Admins can delete student_attendance for their school" ON public.student_attendance;
DROP POLICY IF EXISTS "Users can delete student_attendance for their school" ON public.student_attendance;
DROP POLICY IF EXISTS "Allow all for student_attendance" ON public.student_attendance;
DROP POLICY IF EXISTS "Users can only access their own student attendance" ON public.student_attendance;

-- Tenant-scoped policies: Can only access attendance for students belonging to caller's school
CREATE POLICY "Users can view student_attendance for their school"
ON public.student_attendance FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.students s
    WHERE s.id = student_attendance.student_id
    AND (
      s.user_id = auth.uid() OR
      EXISTS (SELECT 1 FROM public.teachers t WHERE t.auth_user_id = auth.uid() AND t.user_id = s.user_id)
    )
  )
);

CREATE POLICY "Users can insert student_attendance for their school"
ON public.student_attendance FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.students s
    WHERE s.id = student_attendance.student_id
    AND (
      s.user_id = auth.uid() OR
      EXISTS (SELECT 1 FROM public.teachers t WHERE t.auth_user_id = auth.uid() AND t.user_id = s.user_id)
    )
  )
);

CREATE POLICY "Users can update student_attendance for their school"
ON public.student_attendance FOR UPDATE USING (
  EXISTS (
    SELECT 1 FROM public.students s
    WHERE s.id = student_attendance.student_id
    AND (
      s.user_id = auth.uid() OR
      EXISTS (SELECT 1 FROM public.teachers t WHERE t.auth_user_id = auth.uid() AND t.user_id = s.user_id)
    )
  )
) WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.students s
    WHERE s.id = student_attendance.student_id
    AND (
      s.user_id = auth.uid() OR
      EXISTS (SELECT 1 FROM public.teachers t WHERE t.auth_user_id = auth.uid() AND t.user_id = s.user_id)
    )
  )
);

CREATE POLICY "Users can delete student_attendance for their school"
ON public.student_attendance FOR DELETE USING (
  EXISTS (
    SELECT 1 FROM public.students s
    WHERE s.id = student_attendance.student_id
    AND (
      s.user_id = auth.uid() OR
      EXISTS (SELECT 1 FROM public.teachers t WHERE t.auth_user_id = auth.uid() AND t.user_id = s.user_id)
    )
  )
);

-- 2. Restrict Students and Vehicles Modifications to School Admin
DROP POLICY IF EXISTS "Users can only access their own students" ON public.students;
DROP POLICY IF EXISTS "Users can only access their own students or if they are staff" ON public.students;
DROP POLICY IF EXISTS "Users can access their own students or students of their admin" ON public.students;
DROP POLICY IF EXISTS "Admins and Staff can view students" ON public.students;
DROP POLICY IF EXISTS "Only Admin can insert students" ON public.students;
DROP POLICY IF EXISTS "Only Admin can update students" ON public.students;
DROP POLICY IF EXISTS "Only Admin can delete students" ON public.students;

CREATE POLICY "Admins and Staff can view students"
ON public.students FOR SELECT
USING (
  auth.uid() = user_id 
  OR 
  EXISTS (SELECT 1 FROM public.teachers WHERE auth_user_id = auth.uid() AND user_id = students.user_id)
);

CREATE POLICY "Only Admin can insert students"
ON public.students FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Only Admin can update students"
ON public.students FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Only Admin can delete students"
ON public.students FOR DELETE
USING (auth.uid() = user_id);

-- Vehicles: Staff can view; Admin can mutate
DROP POLICY IF EXISTS "Users can only access their own vehicles" ON public.vehicles;
DROP POLICY IF EXISTS "Users can only access their own vehicles or if they are staff" ON public.vehicles;
DROP POLICY IF EXISTS "Users can access their own vehicles or vehicles of their admin" ON public.vehicles;
DROP POLICY IF EXISTS "Admins and Staff can view vehicles" ON public.vehicles;
DROP POLICY IF EXISTS "Only Admin can mutate vehicles" ON public.vehicles;
DROP POLICY IF EXISTS "Only Admin can insert vehicles" ON public.vehicles;
DROP POLICY IF EXISTS "Only Admin can update vehicles" ON public.vehicles;
DROP POLICY IF EXISTS "Only Admin can delete vehicles" ON public.vehicles;

CREATE POLICY "Admins and Staff can view vehicles"
ON public.vehicles FOR SELECT
USING (
  auth.uid() = user_id 
  OR 
  EXISTS (SELECT 1 FROM public.teachers WHERE auth_user_id = auth.uid() AND user_id = vehicles.user_id)
);

CREATE POLICY "Only Admin can insert vehicles"
ON public.vehicles FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Only Admin can update vehicles"
ON public.vehicles FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Only Admin can delete vehicles"
ON public.vehicles FOR DELETE
USING (auth.uid() = user_id);

-- 3. Composite Performance Indexes
CREATE INDEX IF NOT EXISTS idx_payments_student_year ON public.payments(student_id, academic_year);
CREATE INDEX IF NOT EXISTS idx_payments_user_id ON public.payments(user_id);
CREATE INDEX IF NOT EXISTS idx_students_user_status ON public.students(user_id, status);
CREATE INDEX IF NOT EXISTS idx_students_class ON public.students(class);
CREATE INDEX IF NOT EXISTS idx_student_attendance_lookup ON public.student_attendance(date, student_id, type);
CREATE INDEX IF NOT EXISTS idx_teachers_auth_lookup ON public.teachers(auth_user_id, user_id);
CREATE INDEX IF NOT EXISTS idx_attendance_date_admin ON public.attendance(date, admin_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_subscriptions_payment_id ON public.subscriptions(razorpay_payment_id);
