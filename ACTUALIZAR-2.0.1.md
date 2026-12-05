# Actualización y recuperación de Schulte25

## Despliegue

La distribución vigente es 3.0.0. La rama `main` contiene la aplicación estática, el Service Worker, los recursos versionados y la API PHP opcional. El despliegue Git de Hostinger publica directamente la raíz del repositorio. No requiere compilación.

1. Conservar un respaldo de la instalación y del almacenamiento privado.
2. Confirmar la publicación de `index.html`, `assets/3.0.0/`, `sw.js` y `.htaccess`.
3. Acceder al sitio mediante HTTPS y verificar la versión mostrada.
4. Si existe una PWA instalada, cerrar sus otras ventanas y abrir de nuevo la aplicación. Si persiste la versión anterior, utilizar la herramienta de recuperación.
5. Confirmar que los perfiles y las partidas anteriores estén disponibles antes de eliminar copias antiguas.

## Recuperación de caché

Abrir https://schulte.arturdevs.net/repair-2.0.1.html y seleccionar la acción de reparación. La URL se conserva por compatibilidad. La utilidad retira registros y cachés asociados al ámbito de la aplicación, sin borrar LocalStorage ni IndexedDB.

No eliminar los datos del sitio desde el navegador: los historiales anteriores se conservan como respaldo de migración. La exportación JSON permite trasladar los perfiles entre instalaciones.

## Verificación

Comprobar inicio, selector, cronómetro, registro de partidas, desafíos, temas y recuperación offline. La sincronización solo se verifica cuando se ha habilitado expresamente en el servidor. Los recursos de versiones previas pueden mantenerse hasta que todas las ventanas activas se hayan actualizado. El acceso HTTPS y las políticas de seguridad deben verificarse en el hosting efectivo.
