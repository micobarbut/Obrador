// Configuración de la clasificación del equipo (Supabase).
// Mientras estos dos valores estén vacíos, el juego funciona pero sin clasificación compartida.
// La "anon key" de Supabase es pública por diseño: la base de datos solo deja leer la clasificación
// y guardar puntuaciones a través de la función submit_score (ver setup/supabase.sql).
window.OBRADOR_CFG = {
  supabaseUrl: '',
  supabaseKey: ''
};
