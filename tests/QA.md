# Control de calidad

## Versión 2.0.1 — Validación previa a publicación

| Comprobación | Resultado |
|---|---|
| Motor de juego | 5 de 5 grupos de pruebas aprobados |
| Combinaciones de tamaño y modo | 13 verificadas |
| Validación de sintaxis PHP | Sin errores |

Comandos reproducibles:

```bash
node --test tests/core.test.cjs
php -l sync.php
```

## Validaciones de la distribución 2.0.1

Las pruebas de interfaz de la distribución autocontenida abarcaron resoluciones de 320, 360, 390, 768 y 1280 px, ausencia de desbordamiento horizontal, indicadores en cuatro columnas, inicialización del perfil, registro de errores, secuencia del 1 al 25, resultado completo y panel de progreso. El almacenamiento del navegador se simuló en el entorno de pruebas; no se registraron errores JavaScript durante esas comprobaciones.

## Validaciones previas de la versión 2.0.0

El motor fue evaluado mediante cinco grupos de pruebas, incluyendo unicidad de fichas, alfabeto español, reto diario reproducible, migración, validación, deduplicación, estadísticas y logros.

La API PHP fue evaluada en un servidor de desarrollo mediante solicitudes HTTP directas: inserción, combinación, deduplicación, recuperación desde otro cliente, aislamiento de claves, rechazo de puntuaciones inválidas y eliminación remota. El endpoint permanece sin cambios en la versión 2.0.1.

Las pruebas de interfaz incluyeron modo descendente, letras con Ñ, cancelación, tablero 7×7, vencimiento mediante reloj virtual, retos diarios, filtros, exportaciones, perfiles e importación.

## Verificaciones pendientes en producción

- Registro y actualización efectiva del Service Worker, instalación PWA y arranque offline mediante HTTPS.
- Persistencia real del almacenamiento local y actualización de instalaciones anteriores.
- Configuración de caché HTTP y CSP del hosting.
- Sincronización de extremo a extremo entre navegador y PHP.
- Audio y experiencia táctil en hardware móvil, incluido Safari/iOS.
- Integración efectiva del adaptador con el backend de PequeLab.

La publicación del código en Git no acredita por sí sola el despliegue de Hostinger ni las verificaciones anteriores.


## 2.1.0

La matriz de regresión incluye sintaxis PHP, motor, coherencia de scripts versionados y restricciones de la API con datos sintéticos. El despliegue HTTPS, cabeceras efectivas, caché del navegador, cuotas del proveedor y pruebas de integración requieren verificación en el entorno de destino. No se certifican resultados de producción sin evidencia de ejecución.

## 2.1.1

Las pruebas de retroalimentación simulan la reanudación del contexto de audio, reproducción WAV alternativa, ausencia de API y bloqueo. La salida acústica requiere comprobación en hardware real. La API PHP conserva el código de 2.1.0. Los resultados de práctica continúan sin certificación de integridad.

## 2.1.2

La regresión cubre la normalización de fechas de respaldo antes de exportar CSV. La prueba de frecuencia evita depender de la duración restante de la ventana de un minuto. La verificación acústica en hardware real y la validación del despliegue permanecen independientes de las pruebas unitarias.

## 2.2.0

La regresión de distribución contempla la presencia de secciones de navegación, ajustes, temas, controles de retroalimentación y coherencia de recursos versionados. La comprobación visual en navegadores y la percepción física en dispositivos requieren ejecución en el entorno de destino; no se certifican a partir de inspección estática.

## 2.2.1

La regresión de distribución comprueba la coincidencia entre scripts fuente y versionados, los controles del encabezado, la navegación y el contrato del módulo de audio. La verificación visual, la reproducción acústica en hardware y el despliegue efectivo requieren pruebas de ejecución.
