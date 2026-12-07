# Simulador PIENSE II · Matemáticas

Aplicación web para practicar la **Prueba de Aprovechamiento en Matemáticas de PIENSE II**:
35 ejercicios de selección múltiple en 35 minutos, sin calculadora, con las cuatro áreas y los
24 contenidos de la *Guía de estudio PIENSE II*.

## Qué hace

- **Prueba completa**: 35 ejercicios (8 de numeración y operación, 10 de álgebra, 10 de geometría y medición, 7 de estadística y probabilidad), en el orden de la prueba de práctica oficial.
- **Por área disciplinar**: una sola área, con la cantidad de la prueba real o con 15 o 20 ejercicios.
- **Por contenido temático**: uno o varios de los 24 contenidos de la guía; muestra el porcentaje acumulado de cada uno y puede elegir automáticamente los más débiles.
- **Cronómetro**: tiempo oficial (1 minuto por ejercicio, cuenta regresiva, entrega automática y avisos a los 5 y 1 minutos) o tiempo libre.
- **Hoja de respuestas** con burbujas, marcado para revisar, navegación con teclado (A–D, flechas) e información de referencia (fórmulas y símbolos).
- **Banco paramétrico**: 115 generadores de reactivos; los valores cambian en cada intento. Las opciones numéricas se ordenan de menor a mayor.
- **Resultados** como en la guía (número de correctas; todos los ejercicios valen lo mismo): porcentaje, incorrectas, sin responder, tiempo, desempeño por área y por contenido, y revisión de cada ejercicio con su solución.
- **Usuarios e historial** en el navegador, exportación a CSV y, de forma opcional, envío a una base de datos compartida (Supabase).

> Herramienta independiente de práctica. No está afiliada al College Board ni reproduce reactivos oficiales. La clasificación de desempeño es orientativa.

## Publicar en GitHub Pages

1. Cree un repositorio público (por ejemplo `piense-matematicas`) y suba todos los archivos de esta carpeta.
2. En el repositorio: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, rama `main`, carpeta `/ (root)`.
3. En uno o dos minutos la aplicación queda en `https://<usuario>.github.io/piense-matematicas/`.

No requiere compilación ni servidor: son archivos estáticos (HTML, CSS y JavaScript).

## Base de datos de usuarios (opcional)

Sin configuración, cada estudiante tiene su perfil e historial **solo en su navegador**.
Para que el profesor reciba los resultados de todos:

1. Cree un proyecto gratuito en [Supabase](https://supabase.com).
2. En *SQL Editor* ejecute `supabase/schema.sql`.
3. Escriba la URL del proyecto y la clave **anon public** en `js/config.js`.

Los estudiantes solo pueden insertar registros (no leen ni modifican datos de otros). Los resultados se consultan en el *Table Editor* de Supabase (tabla `intentos` o vista `resumen_por_grupo`) y se pueden exportar a CSV.

## Estructura

```
index.html            Estructura de la página
css/styles.css        Identidad gráfica
js/util.js            Azar con semilla, formato matemático, armado y orden de opciones
js/figures.js         Figuras SVG (rectas, triángulos, gráficas, plano cartesiano…)
js/bank.js            Áreas, contenidos, distribución de la prueba y generadores de reactivos
js/store.js           Perfiles, historial y sincronización opcional
js/app.js             Interfaz, cronómetro y resultados
js/config.js          Configuración (Supabase, minutos por ejercicio)
supabase/schema.sql   Tablas y permisos de la base de datos opcional
tests/stress.js       Prueba masiva del banco: node tests/stress.js 500
```

## Agregar reactivos

Cada generador en `js/bank.js` recibe un generador de azar `R` y devuelve el enunciado, la respuesta,
los distractores y la explicación:

```js
add('g7-ejemplo', 'g7', 1, R => {
  const a = R.int(3, 9);
  return { stem: `¿Cuál es el perímetro de un cuadrado de lado ${a}?`, ans: 4 * a, ds: [2 * a, a * a, 3 * a], exp: `4 × ${a} = ${4 * a}.` };
});
```

Después ejecute `node tests/stress.js` para comprobar que todas las variantes tienen cuatro opciones distintas.
