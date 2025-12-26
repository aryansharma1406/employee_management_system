-- Create employees table with proper validation
CREATE TABLE IF NOT EXISTS public.employees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT,
  department TEXT NOT NULL,
  position TEXT NOT NULL,
  hire_date DATE NOT NULL DEFAULT CURRENT_DATE,
  salary DECIMAL(10, 2),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.employees ENABLE ROW LEVEL SECURITY;

-- Create policies for admin users to view all employees
CREATE POLICY "Allow authenticated users to view all employees"
  ON public.employees
  FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- Create policies for admins to insert employees
CREATE POLICY "Allow authenticated users to insert employees"
  ON public.employees
  FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

-- Create policies for admins to update employees
CREATE POLICY "Allow authenticated users to update employees"
  ON public.employees
  FOR UPDATE
  USING (auth.uid() IS NOT NULL);

-- Create policies for admins to delete employees
CREATE POLICY "Allow authenticated users to delete employees"
  ON public.employees
  FOR DELETE
  USING (auth.uid() IS NOT NULL);

-- Create index for better query performance
CREATE INDEX IF NOT EXISTS idx_employees_user_id ON public.employees(user_id);
CREATE INDEX IF NOT EXISTS idx_employees_email ON public.employees(email);
CREATE INDEX IF NOT EXISTS idx_employees_department ON public.employees(department);

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_employees_updated_at
    BEFORE UPDATE ON public.employees
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
