# Schulte25

Aplicación web progresiva (PWA) de entrenamiento de atención y búsqueda visual mediante tablas de Schulte. Cada partida tiene una duración máxima de 25 segundos. La versión 2.2.0 utiliza HTML5, CSS y JavaScript sin dependencias externas; PHP 8.1 o superior es opcional para sincronizar historiales.

## Funcionalidades

- Tableros aleatorios de 3×3 a 7×7, secuencias ascendentes, descendentes y alfabéticas (hasta 5×5, con Ñ).
- Validación consecutiva, cronómetro, aciertos, errores y finalización automática.
- Perfiles locales, retos diarios reproducibles, objetivos semanales, rachas y nueve logros.
- Estadísticas filtradas por nivel, modo y periodo; exportación CSV, respaldo JSON y restauración sin duplicados.
- Sonido, vibración y alternativa monocromática.
- Instalación PWA y recursos offline versionados.
- Sincronización manual opcional mediante API PHP y clave privada.
- Adaptador de integración con PequeLab mediante eventos del mismo origen.

La herramienta se destina a la práctica personal; no constituye una evaluación clínica ni un instrumento diagnóstico estandarizado.

## Despliegue

Producción: [schulte.arturdevs.net](https://schulte.arturdevs.net/). La rama de publicación es `main`.

El directorio de despliegue de Hostinger debe coincidir con la raíz web efectiva del subdominio. El repositorio contiene directamente `index.html`; no requiere Node.js, compilación, Composer ni MySQL para operar. HTTPS es obligatorio para la instalación PWA y la sincronización en producción.

Antes de conectar Git a una instalación existente, debe respaldarse el contenido actual y verificarse el procedimiento de despliegue del hosting. Deben conservarse la configuración propia del servidor, el almacenamiento privado y el origen web. Para actualizar desde una versión anterior, se recomienda seguir [la guía de actualización](ACTUALIZAR-2.0.1.md).

## Arquitectura

| Archivo | Función |
|---|---|
| `index.html` | Aplicación con estilos integrados y scripts versionados |
| `styles.css` | Fuente de estilos responsive |
| `core.js` | Motor de juego, reglas, validación y métricas |
| `feedback.js` | Retroalimentación de audio y vibración, con detección de capacidad |
| `app.js` | Interfaz, cronómetro, perfiles, almacenamiento e integración |
| `sw.js` | Service Worker y caché versionada |
| `manifest.webmanifest` | Metadatos e iconos PWA |
| `sync.php` | API opcional de sincronización |
| `repair-2.0.1.html` | Recuperación de caché sin eliminar datos locales |
| `integracion/` | Adaptador y ejemplo de PequeLab |
| `tests/` | Pruebas unitarias y control de calidad |

Los archivos CSS y JavaScript se conservan como fuentes de mantenimiento. Los scripts de producción se publican bajo `assets/<versión>/` y deben coincidir con sus fuentes. Los estilos permanecen integrados en el HTML. Las actualizaciones de la PWA deben mantener coherencia entre el identificador de versión del HTML y el Service Worker.

## Datos y métricas

El estado se almacena en `schulte25.state.v2`. El historial anterior `schulte25.history.v1` se importa automáticamente cuando no existe un estado v2 válido. Los perfiles no son cuentas autenticadas. Los datos se guardan localmente sin cifrado; se recomienda realizar respaldos periódicos.

La precisión corresponde a aciertos / (aciertos + errores). El mejor tiempo se calcula exclusivamente sobre tableros completados. Los resultados deben compararse en condiciones equivalentes de tamaño, modo, dispositivo y configuración visual. La fecha del reto diario utiliza el calendario local; los resultados no constituyen un ranking verificado.

## Sincronización opcional

La sincronización está deshabilitada por defecto. Para habilitarla se requiere HTTPS, PHP 8.1+, un directorio absoluto privado existente con permisos 0700, y las variables de entorno descritas en [SEGURIDAD.md](SEGURIDAD.md). Las altas se controlan independientemente. Las credenciales nuevas son aleatorias, emitidas por el servidor; las anteriores se conservan únicamente durante la sesión activa. Las operaciones de rotación y borrado revocan la clave anterior. Los resultados son autodeclarados, no evaluaciones verificadas.

## Pruebas

```bash
node --test tests/*.test.cjs
bash tests/sync.test.sh
php -l sync.php
```

Los resultados y las verificaciones pendientes se detallan en [el informe de calidad](tests/QA.md). La documentación de integración se encuentra en [integracion/README.md](integracion/README.md). El historial de versiones se mantiene en [CHANGELOG.md](CHANGELOG.md).

## Retroalimentación del dispositivo

Los controles de sonido y vibración ejecutan una prueba independiente al activarse. El audio utiliza Web Audio con desbloqueo mediante interacción directa y una alternativa WAV local. La vibración utiliza la API Vibration cuando el navegador la ofrece. La reproducción física depende del volumen multimedia, permisos, modo silencioso, No molestar y soporte del dispositivo; Safari/iOS no ofrece esta API de vibración. La interfaz informa los bloqueos detectables. No se garantiza la percepción física de la señal.

## Interfaz de juego 2.2.0

La pantalla de juego muestra el tablero, cronómetro, siguiente elemento, aciertos y errores. La navegación inferior separa la práctica, el desafío diario y las estadísticas; el engrane abre los ajustes de nivel, modo, apariencia, perfil, objetivo semanal y datos. Los temas claro, cálido y oscuro se conservan en el estado local. Los controles superiores muestran el estado del sonido y la vibración mediante iconos.

La vibración se solicita directamente durante la interacción del usuario. En Ajustes se ofrece una prueba manual de 400 ms y un diagnóstico de disponibilidad. Una respuesta positiva de la API indica aceptación por el navegador, no confirmación de movimiento físico. El sistema operativo, el navegador y la configuración háptica pueden impedir la vibración; la PWA no puede forzarla.
