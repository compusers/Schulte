# Schulte25

Aplicación web progresiva de entrenamiento visual y búsqueda secuencial. La versión 3.0.0 funciona con HTML, CSS y JavaScript sin dependencias externas de producción. La sincronización opcional requiere PHP 8.1 o superior.

## Experiencia de juego

- Inicio, desafíos diarios, progreso y ajustes independientes.
- Niveles de 3×3 a 9×9, desbloqueables mediante retos ascendentes completados. Los niveles utilizados previamente permanecen disponibles.
- Siete modalidades: ascendente, descendente, letras, alfanumérica, alternancia Schulte-Gorbov, memoria visual y operaciones.
- Cuenta regresiva de tres segundos; el cronómetro de juego comienza al revelar el tablero. Memoria visual incorpora cinco segundos de observación.
- Reto clásico de 25 segundos, tiempos configurables de 40, 60, 90 o 120 segundos y modo Zen con protección técnica de una hora.
- Récords por configuración, puntos, experiencia XP, objetivos semanales, logros y recomendación de nivel.
- Calendario de desafíos reproducibles, práctica de fechas anteriores y trofeos mensuales por completar todos los días del mes.
- Estadísticas comparables por nivel, modalidad y límite: precisión, tiempos, mediana, variación mediana, mejora y mapas por posición de hasta 100 partidas recientes.
- Temas claro, cálido, oscuro y alto contraste, fichas monocromáticas, controles accesibles, audio y compatibilidad con movimiento reducido.
- Instalación PWA, funcionamiento offline tras instalación de recursos y respaldo JSON/CSV.

Los resultados son métricas de práctica personal, no evaluaciones clínicas ni clasificaciones certificadas.

## Arquitectura

La distribución vigente se ubica en `assets/3.0.0/`. Los recursos de 2.2.1 se conservan temporalmente para ventanas ya abiertas; no se cargan en 3.0.0.

| Módulo | Responsabilidad |
|---|---|
| core.js | Reglas y compatibilidad de retos e historiales originales |
| rules.js | Configuraciones, validación, secuencias y métricas |
| round.js | Estado y cronómetro de una partida |
| feedback.js | Audio local |
| storage.js | IndexedDB, migración y respaldo |
| ui.js | Operaciones DOM y exportación |
| game.js | Interacción con tablero y estados de partida |
| views.js | Inicio, selector, calendario y estadísticas |
| settings.js | Preferencias, perfiles y sincronización |
| app.js | Inicialización, navegación y coordinación |
| styles.css | Temas, componentes y diseño adaptable |
| server/validation.php | Validación del contrato de sincronización |
| sync.php | API y controles de acceso, frecuencia y cuotas |
| sw.js | Recursos offline y actualización versionada |

No existe compilación ni instalación de dependencias en el servidor. La interfaz actualiza el cronómetro de forma independiente, usa delegación de eventos para el tablero y carga las estadísticas al abrir su pantalla. El mapa de calor limita su cálculo a las últimas 100 partidas comparables. IndexedDB guarda registros por partida, no el historial completo en cada selección.

## Datos y privacidad

El estado v2 y el historial v1 se migran al primer arranque; los originales se conservan. IndexedDB utiliza un almacén de metadatos y otro de partidas con índice de perfil. La alternativa local se utiliza si el navegador no ofrece IndexedDB. Los respaldos v2 y v3 se admiten con validación y límites; las credenciales no se guardan en los respaldos. Los registros históricos sin detalle por posición no generan muestras artificiales.

La sincronización por clave es opcional y está deshabilitada por defecto. No exige registro con correo electrónico. El servidor genera credenciales aleatorias, admite rotación y revocación, y requiere un directorio privado con permisos adecuados. Las cuentas por clave son historiales remotos privados, no cuentas personales autenticadas mediante contraseña. Los perfiles locales no son fronteras de autorización. Consultar [SEGURIDAD.md](SEGURIDAD.md).

## Despliegue

Producción: https://schulte.arturdevs.net/ · Rama `main`.

Publicar el contenido del repositorio en la raíz efectiva del subdominio mediante Git. No se requiere compilación, GitHub Actions ni Node.js en producción. Mantener HTTPS, las reglas de `.htaccess` y el almacenamiento privado fuera de la raíz pública.

La [guía de actualización](ACTUALIZAR-2.0.1.md) describe la recuperación de caché sin borrar datos. El adaptador de [PequeLab](integracion/README.md) conserva el contrato original del modo embebido.

## Pruebas locales

Con Node.js 22 y PHP 8.1+:

```bash
node --test tests/*.test.cjs
php -l sync.php
php -l server/validation.php
bash tests/sync.test.sh
```

La comprobación de navegador es opcional y requiere Playwright instalado en un entorno de desarrollo. Ver [tests/QA.md](tests/QA.md). No existe un flujo de ejecución remota obligatorio; la publicación depende exclusivamente del mecanismo de despliegue Git del hosting.
