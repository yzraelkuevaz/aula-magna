ALTER TABLE public.alumnos ADD COLUMN IF NOT EXISTS nombre_pila text;
ALTER TABLE public.alumnos ADD COLUMN IF NOT EXISTS apellido_paterno text;
ALTER TABLE public.alumnos ADD COLUMN IF NOT EXISTS apellido_materno text;
ALTER TABLE public.alumnos ADD COLUMN IF NOT EXISTS curp text;
ALTER TABLE public.alumnos ADD COLUMN IF NOT EXISTS fecha_nacimiento date;
ALTER TABLE public.alumnos ADD COLUMN IF NOT EXISTS sexo text;
ALTER TABLE public.evaluaciones_archivos ADD COLUMN IF NOT EXISTS categoria text NOT NULL DEFAULT 'evaluaciones';
CREATE INDEX IF NOT EXISTS evaluaciones_archivos_usuario_categoria_idx ON public.evaluaciones_archivos (user_id, categoria);
COMMENT ON COLUMN public.alumnos.nombre IS 'Nombre completo para visualización y compatibilidad; las nuevas altas conservan también sus partes separadas.';