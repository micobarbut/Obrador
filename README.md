# Obrador · Match-3 de panadería

Juego interno del equipo: combina croissants, cookies, muffins, barras, napolitanas y dónuts.
Web app instalable en el móvil (pantalla de inicio) que funciona sin conexión.

## Publicar (una sola vez)

1. **Settings → Pages → Build and deployment**: *Source* = **Deploy from a branch**, *Branch* = **main** y carpeta **/ (root)** → **Save**.
2. En un par de minutos el juego estará en `https://micobarbut.github.io/Obrador/`.

## Instalar en el móvil

- **Android (Chrome):** abre el enlace y pulsa **Instalar en el móvil** (o menú ⋮ → *Añadir a pantalla de inicio*).
- **iPhone (Safari):** abre el enlace, pulsa **Compartir** → **Añadir a pantalla de inicio**.

## Activar la clasificación del equipo (Supabase, gratis)

1. Crea un proyecto en <https://supabase.com>.
2. En **SQL Editor**, pega y ejecuta `setup/supabase.sql`.
3. En **Project Settings → API**, copia la **Project URL** y la clave pública (**Publishable key**, o la **anon** de "Legacy API keys").
4. Pégalas en `config.js` y guarda el cambio.

Sin estos datos el juego funciona igual, pero sin clasificación compartida.

## Archivos

| Archivo | Para qué sirve |
|---|---|
| `index.html` | El juego completo |
| `config.js` | Datos de conexión de la clasificación |
| `manifest.webmanifest`, `sw.js` | Instalación como app y modo sin conexión |
| `icons/` | Icono de la app (los PNG se generan solos con GitHub Actions) |
| `setup/supabase.sql` | Base de datos de la clasificación |
