/* Configuración del simulador.
   Para guardar usuarios e intentos en una base de datos compartida (opcional),
   cree un proyecto gratuito en https://supabase.com, ejecute supabase/schema.sql
   y escriba aquí la URL del proyecto y la clave pública "anon".
   Si se deja vacío, todo se guarda solo en el navegador de cada estudiante. */
window.PIENSE_CONFIG = {
  supabaseUrl: '',      // ej. 'https://abcdefgh.supabase.co'
  supabaseAnonKey: '',  // clave pública anon (no la service_role)
  institucion: '',      // texto opcional que aparece en el pie de los resultados
  minutosPorEjercicio: 1 // 35 ejercicios en 35 minutos, como la prueba real
};
