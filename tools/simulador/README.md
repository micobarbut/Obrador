# Simulador de dificultad

Juega cada nivel muchas veces con un jugador automático para medir su dificultad real.

**Calibración usada (diciembre 2026)**
- Una persona del equipo rinde como el bot con el **70 %** de los movimientos (comparado con las marcas reales del reto del día).
- Curva objetivo (% de partidas ganadas): diente de sierra por capítulo. Sube dentro de cada capítulo, respiro en los niveles 5 y 8, jefe en el 10. Cada capítulo empieza algo más difícil que el anterior.
- Estrellas (v3.16): tabla STARS_T por vuelta (1.ª a 7.ª) y pedido. 2★ = percentil 10 y 3★ = percentil 30 de las puntuaciones ganadoras del bot (≈ 90 % y 70 % de las victorias). Se mide con `node star_audit.js <vuelta-1> 40`.
- Vueltas: -2 % movimientos, +4 % pedido, +3 % meta por vuelta (tope en la 7.ª).

**Uso (Node 18+ y Python 3)**
1. `python3 extraer_motor.py` — copia la lógica del juego.
2. `node -e "const S=require('./sim.js');process.stdout.write(JSON.stringify(S.LEVELS.map(L=>({moves:L.moves,types:L.types,collect:L.collect||null,ice:L.ice||null,target:L.target||null}))))" > levels.json`
3. `node measure.js 0 50 40 > m_a.json` y `echo {} > m_b.json` — mide los niveles.
4. `node pool.js 0 30 40 > p_a.json` y `echo {} > p_b.json` — mide los patrones de hielo.
5. `python3 calibrate2.py` → `levels_cal.json`; `node stars.js 0 50 40` → estrellas.
