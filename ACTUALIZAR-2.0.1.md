# Actualización a Schulte25 2.0.1

## Alcance

La versión 2.0.1 corrige incompatibilidades de recursos asociadas a cachés de versiones anteriores. El documento principal incluye los estilos y el motor completos; los archivos fuente independientes se conservan para mantenimiento. No se modifica el contrato de la API PHP ni las claves de almacenamiento local.

## Despliegue mediante Git en Hostinger

- Repositorio: https://github.com/compusers/Schulte.git
- Rama de publicación: `main`.
- Destino: raíz web efectiva de `schulte.arturdevs.net`, con `index.html` directamente accesible.
- Compilación y dependencias de producción: no requeridas.

1. Realizar un respaldo de la instalación y de la configuración del servidor. Conservar los datos privados fuera de la raíz web.
2. Configurar el despliegue Git del subdominio con la rama `main`. Si el directorio contiene una instalación anterior, revisar las condiciones de Hostinger para vincular un repositorio sin perder archivos de configuración ni datos.
3. Ejecutar el despliegue inicial y habilitar el mecanismo de actualización automática mediante el webhook proporcionado por Hostinger, conforme a las opciones disponibles en el panel.
4. Confirmar que los archivos del repositorio se encuentren directamente en la raíz web del subdominio. Purgar la caché de servidor o CDN si está habilitada.
5. Comprobar el encabezado de versión y ejecutar las verificaciones funcionales descritas a continuación.

Como alternativa al despliegue Git, puede extraerse el paquete completo de la versión en la misma raíz web, sustituyendo únicamente los archivos correspondientes.

## Recuperación de caché

Cerrar las demás pestañas y la PWA instalada, si existe. Acceder a https://schulte.arturdevs.net/repair-2.0.1.html y seleccionar **Reparar y abrir Schulte**. La utilidad retira registros y entradas de caché asociados al ámbito de la aplicación, sin borrar `localStorage`.

No debe eliminarse el almacenamiento del sitio: el estado utiliza `schulte25.state.v2` y conserva la compatibilidad con `schulte25.history.v1`. Se recomienda exportar un respaldo JSON de los perfiles.

## Verificación posterior al despliegue

- Confirmar que se muestre V2.0.1 y el perfil activo tenga nombre.
- Iniciar una partida y comprobar el cronómetro, los números y los contadores de aciertos y errores.
- Completar una ronda y verificar su registro en Progreso.
- Instalar la PWA mediante HTTPS, verificar el registro del Service Worker y probar el arranque sin conexión después de una visita online.
- Comprobar la sincronización únicamente cuando el endpoint y el almacenamiento privado se encuentren configurados.

## Configuración HTTP y CSP

No se incluye un archivo `.htaccess` en esta versión para preservar las reglas específicas del hosting. Si se requiere revalidar el HTML y el Service Worker, puede incorporarse el siguiente bloque a la configuración existente de Apache o LiteSpeed, previa revisión:

```apache
<IfModule mod_headers.c>
  <FilesMatch "^(index\.html|sw\.js|repair-2\.0\.1\.html)$">
    Header set Cache-Control "no-cache, must-revalidate"
  </FilesMatch>
</IfModule>
```

Una política CSP que bloquee scripts o estilos inline requiere hashes CSP compatibles con esta versión o una política equivalente debidamente acotada. No se recomienda deshabilitar una política global sin revisar su impacto. Ante un fallo persistente, deben comprobarse la versión del recurso servido, la consola del navegador y el estado del Service Worker.
