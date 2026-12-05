# Seguridad y operación — 2.1.0

## Configuración de producción

La aplicación local opera sin PHP. La API remota responde 503 mientras SCHULTE_SYNC_ENABLED no sea 1. Para habilitarla, configurar en el entorno PHP (no en archivos públicos):

| Variable | Valor |
|---|---|
| SCHULTE_SYNC_ENABLED | 1 |
| SCHULTE_SYNC_DIR | Ruta absoluta existente, privada, fuera de todas las raíces web, permisos 0700 |
| SCHULTE_SYNC_REGISTER | 1 únicamente durante el alta autorizada de historiales |
| SCHULTE_SYNC_TTL_DAYS | 0 (sin expiración) o número de días, hasta 3650 |

Los historiales heredados con nombres hash SHA-256 se conservan si se configura el directorio privado original. No se migran ni eliminan automáticamente. Los archivos de bloqueo heredados deben revisarse y retirarse durante mantenimiento, con la API detenida. Las claves anteriores conocidas se aceptan solo si existe su historial. Al iniciar la migración se muestra un aviso visible; no debe cerrarse la pestaña hasta copiar cada clave. La interfaz retira claves persistentes al iniciar; deben copiarse a un gestor de contraseñas antes de cerrar la sesión. Si se pierde una respuesta de alta o rotación, no existe recuperación de credenciales; conservar respaldo local.

## Límites y controles

- 120 solicitudes por minuto global y 12 por dirección IP; ventana fija, no se confía en cabeceras de proxy suministradas por el cliente.
- 1000 historiales y 128 MiB agregados; 5 MiB por petición e historial, 10000 registros por historial.
- Un único bloqueo no bloqueante para mutaciones; respuesta 503 bajo concurrencia. No se crean archivos por credenciales inexistentes.
- Registro acotado de operaciones sin claves, nombres, historiales ni direcciones IP; el control de frecuencia mantiene hashes de IP durante la ventana.
- Rotación y borrado revocan el identificador anterior. La retención opcional se aplica durante operaciones de mantenimiento de la API.
- CSP restringe scripts al mismo origen, encuadres al mismo origen y conexiones al mismo origen. Los estilos inline son necesarios para la interfaz.
- Los perfiles locales no son cuentas ni un límite de autorización. Las puntuaciones se generan en el navegador y son práctica no verificada. Una evaluación certificada exige otro modelo de identidad y supervisión.

## Verificación de despliegue

Confirmar compatibilidad de .htaccess con Apache/LiteSpeed, redirección HTTPS, encabezados efectivos, raíz pública, permisos y denegación de archivos de mantenimiento. Comprobar instalación PWA y actualización desde 2.0.1 en un dispositivo real. Verificar que la API permanezca deshabilitada si no se ha configurado el directorio privado. No ejecutar pruebas de carga en producción compartida.

El endurecimiento de aplicación no sustituye los límites de procesos, CPU, disco y peticiones del proveedor ni la revisión periódica de registros.

## Política de medios en 2.1.1

La política CSP admite audio del mismo origen y datos WAV generados localmente. La directiva script-src permanece restringida al mismo origen, sin JavaScript inline. La protección de perfiles locales no equivale a autenticación. Los resultados autodeclarados no deben tratarse como una evaluación certificada.

## Exportaciones en 2.1.2

Las fechas de partidas se normalizan a ISO 8601 con año de cuatro dígitos antes de almacenar o exportar. Los datos de origen siguen siendo autodeclarados; la normalización evita interpretar fechas importadas como fórmulas en hojas de cálculo, pero no certifica el rendimiento.

## Esquema de resultados 3.0.0

La API conserva el modelo de credenciales privadas, los límites de peticiones, las cuotas y el bloqueo global no bloqueante. La validación se centraliza en `server/validation.php`, excluido del acceso HTTP directo. Los datos ampliados admiten límites de tiempo, modos, intervalos y recuentos por posición. Los registros anteriores se interpretan con límite de 25 segundos. El servidor no certifica la autenticidad de la partida ni ofrece cuentas de correo electrónico. La sincronización permanece deshabilitada salvo configuración explícita. El máximo remoto sigue siendo 5 MiB por solicitud e historial; un historial mayor puede mantenerse y exportarse localmente. Se recomienda actualizar todos los dispositivos antes de vincularlos al mismo historial remoto.
