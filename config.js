// Configuración de la clasificación del equipo (Supabase).
// La clave publicable es pública por diseño: la base de datos solo deja leer la clasificación
// y guardar puntuaciones a través de la función submit_score (ver setup/supabase.sql).
window.OBRADOR_CFG = {
  supabaseUrl: 'https://dnagzzbgpbjglqcbqgql.supabase.co',
  supabaseKey: 'sb_publishable_dbd--EdyQhEIUcvB50e6Xw_KMK-WfkN'
};
