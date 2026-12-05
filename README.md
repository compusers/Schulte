# Schulte25

Aplicación web progresiva (PWA) de entrenamiento de atención y búsqueda visual mediante tablas de Schulte. Cada partida tiene una duración máxima de 25 segundos. La versión 2.0.1 utiliza HTML5, CSS y JavaScript sin dependencias externas; PHP 8.1 o superior es opcional para sincronizar historiales.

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
| `index.html` | Aplicación autocontenida con estilos y scripts de la misma versión |
| `styles.css` | Fuente de estilos responsive |
| `core.js` | Motor de juego, reglas, validación y métricas |
| `app.js` | Interfaz, cronómetro, perfiles, almacenamiento e integración |
| `sw.js` | Service Worker y caché versionada |
| `manifest.webmanifest` | Metadatos e iconos PWA |
| `sync.php` | API opcional de sincronización |
| `repair-2.0.1.html` | Recuperación de caché sin eliminar datos locales |
| `integracion/` | Adaptador y ejemplo de PequeLab |
| `tests/` | Pruebas unitarias y control de calidad |

Los archivos CSS y JavaScript se conservan como fuentes de mantenimiento. Cualquier modificación en ellos debe incorporarse también a los bloques correspondientes de `index.html` y validarse antes de publicar. Las actualizaciones de la PWA deben mantener coherencia entre el identificador de versión del HTML y el Service Worker.

## Datos y métricas

El estado se almacena en `schulte25.state.v2`. El historial anterior `schulte25.history.v1` se importa automáticamente cuando no existe un estado v2 válido. Los perfiles no son cuentas autenticadas. Los datos se guardan localmente sin cifrado; se recomienda realizar respaldos periódicos.

La precisión corresponde a aciertos / (aciertos + errores). El mejor tiempo se calcula exclusivamente sobre tableros completados. Los resultados deben compararse en condiciones equivalentes de tamaño, modo, dispositivo y configuración visual. La fecha del reto diario utiliza el calendario local; los resultados no constituyen un ranking verificado.

## Sincronización opcional

`sync.php` requiere HTTPS y PHP 8.1+. El almacenamiento se ubica fuera de la raíz web, en `dirname(DOCUMENT_ROOT)/schulte-private` por defecto, o en la ruta privada absoluta definida mediante `SCHULTE_SYNC_DIR`. Debe verificarse que ningún sitio del hosting exponga dicha carpeta y que PHP tenga los permisos necesarios.

La clave aleatoria de 256 bits funciona como credencial de acceso a un historial. No debe publicarse, compartirse ni almacenarse en el repositorio. La API permite combinar historiales y eliminar la copia remota; no implementa cuentas, recuperación de claves ni cifrado de extremo a extremo. La sincronización es manual y la deduplicación utiliza identificadores de partida. El borrado remoto no elimina las copias locales. Se requieren límites de solicitudes y almacenamiento a nivel de servidor para la exposición pública del endpoint; el servicio no incluye cuotas globales. Si la sincronización no se utiliza, puede restringirse el acceso al endpoint.

## Pruebas

```bash
node --test tests/core.test.cjs
php -l sync.php
```

Los resultados y las verificaciones pendientes se detallan en [el informe de calidad](tests/QA.md). La documentación de integración se encuentra en [integracion/README.md](integracion/README.md). El historial de versiones se mantiene en [CHANGELOG.md](CHANGELOG.md).
