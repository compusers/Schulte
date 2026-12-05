# Historial de versiones

## 3.0.0 — Plataforma de entrenamiento visual

- Inicio independiente, selector de dificultad, preparación de tres segundos y navegación de juego sin distracciones.
- Niveles de 3×3 a 9×9, desbloqueo progresivo y siete modalidades; entrenamiento cronometrado y modo Zen.
- Récords por configuración, puntuación, XP, objetivos, recomendaciones adaptativas y calendario de desafíos con trofeos mensuales.
- Estadísticas de tiempos, precisión, variación mediana, mejora, mapas de búsqueda y errores por posición.
- Persistencia IndexedDB por perfil y partida; importación compatible con formatos anteriores y alternativa local cuando IndexedDB no está disponible.
- Código modular, recursos versionados, cuentas opcionales por clave y sincronización compatible con el esquema extendido.
- Pruebas reproducibles en entorno local y distribución sin compilación ni ejecución remota obligatoria.

## 2.2.1 — Simplificación de controles

- Retroalimentación acústica y visual como mecanismos de confirmación durante la partida.
- Simplificación del encabezado y de los ajustes del dispositivo.
- Depuración de preferencias obsoletas y retirada de recursos de distribuciones anteriores.
- Actualización del Service Worker y conservación de perfiles, estadísticas e historiales.

## 2.2.0 — Experiencia de juego móvil

- Interfaz centrada en tablero y marcadores, navegación inferior para juego, desafío diario y progreso.
- Controles de sonido y ajustes con iconos y estados accesibles.
- Ajustes independientes de la partida, temas claro, cálido y oscuro persistentes.
- Recursos versionados, migración de caché y conservación de perfiles e historiales.

## 2.1.2 — Integridad de exportaciones y regresión

- Normalización de las fechas importadas a ISO 8601 con año de cuatro dígitos para evitar fórmulas en exportaciones CSV.
- Prueba de regresión de fechas heredadas y endurecimiento de la prueba de frecuencia frente al cambio de minuto.
- Conservación de la retroalimentación móvil y las restricciones de sincronización de 2.1.1.

## 2.1.1 — Retroalimentación móvil

- Desbloqueo explícito de Web Audio y reproducción posterior a la reanudación del contexto.
- Alternativa WAV local para navegadores sin Web Audio o con reanudación fallida.
- Pruebas de sonido y avisos de compatibilidad.
- Recursos versionados, compatibilidad PequeLab y política CSP para audio local.
- Pruebas automatizadas con dispositivos simulados; verificación física pendiente.

## 2.1.0 — Seguridad y disponibilidad

- Políticas HTTP, HTTPS, CSP sin scripts inline y protección de archivos de mantenimiento.
- Sincronización deshabilitada por defecto; altas explícitas, cuotas globales y límites de solicitudes.
- Credenciales efímeras en cliente, rotación y revocación; almacenamiento privado obligatorio.
- Retención configurable, registro acotado de operaciones y validación de respaldos.
- Recursos versionados, actualización coordinada del Service Worker y compatibilidad PequeLab.
- Resultados identificados como práctica no verificada y pruebas de regresión.

## 2.0.1

### Correcciones
- Unificación del HTML, los estilos y los scripts para mantener coherencia durante las actualizaciones.
- Renovación de la caché del Service Worker con verificación de versión y prioridad de red para la navegación.
- Incorporación de una utilidad de recuperación de caché que conserva el almacenamiento local.
- Ajustes responsive en controles, selección de perfiles, indicadores y centrado del botón de inicio.
- Incorporación de un diagnóstico visible ante fallos de inicialización.
- Compatibilidad del adaptador de PequeLab con las versiones 2.0.0 y 2.0.1.

## 2.0.0

- Rediseño de interfaz y modo embebido para PequeLab con eventos del mismo origen.
- Consolidación de las funcionalidades de las versiones 1.1.0 a 1.5.0.

## 1.5.0

- Perfiles locales, migración del historial v1, importación y exportación JSON, y sincronización manual mediante PHP.

## 1.4.0

- Retos diarios, objetivos semanales, rachas y estadísticas por nivel, modo y periodo.

## 1.3.0

- Sonido y nueve logros.

## 1.2.0

- Secuencias ascendentes, descendentes y alfabéticas; opción monocromática.

## 1.1.0

- Cinco niveles de dificultad, desde 3×3 hasta 7×7.

## 1.0.0

- Tablero aleatorio de 5×5, cronómetro de 25 segundos, validación de secuencia, registro local de partidas y soporte PWA.
