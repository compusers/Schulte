# Integración de Schulte25 con PequeLab

El módulo embebido permite incorporar actividades de atención visual en una aplicación anfitriona del mismo origen. La distribución incluye un adaptador de eventos JavaScript y un ejemplo independiente. No incluye una conexión efectiva a la base de datos, sesiones, rutas ni sistema de progreso de PequeLab.

## Despliegue

Publicar el módulo en una ruta del mismo origen HTTPS que la aplicación anfitriona, por ejemplo `/actividades/schulte25/`. El archivo `integracion/pequelab.html` contiene una demostración de partida 3×3 y recepción de resultados.

## Ejemplo de integración

```html
<iframe id="schulte" title="Actividad de atención"
  src="/actividades/schulte25/index.html?embed=1&profile=identificador-opaco&size=3&mode=asc"
  style="width:100%;height:720px;border:0"></iframe>
<script src="/actividades/schulte25/integracion/pequelab-bridge.js"></script>
<script>
const dispose = SchultePequeLab.connect(document.querySelector('#schulte'), {
  onReady: () => console.log('Actividad lista'),
  onResult: (result) => {
    // Conectar con el endpoint autenticado de progreso.
    console.log(result);
  }
});
// Ejecutar dispose() al desmontar la actividad.
</script>
```

## Parámetros

| Parámetro | Valores |
|---|---|
| `embed` | `1` para activar el modo embebido |
| `profile` | Identificador opaco de hasta 80 caracteres alfanuméricos, guiones o guiones bajos |
| `size` | 3, 4, 5, 6 o 7 |
| `mode` | `asc`, `desc` o `letters`; letras hasta 5×5 |

Un identificador ausente o inválido utiliza el perfil de invitado. La separación de perfiles es local y no constituye una frontera de autenticación. No deben incluirse nombres, correos u otros datos personales en la URL. Debe evitarse la ejecución simultánea de varias instancias con el mismo identificador.

## Contrato de eventos

El puente valida el iframe, el origen y la versión (2.0.0, 2.0.1, 2.1.0, 2.1.1, 2.1.2, 2.2.0, 2.2.1 o 3.0.0).

| Evento | Dirección |
|---|---|
| `schulte:available` | Iframe → anfitrión |
| `schulte:init` | Anfitrión → iframe |
| `schulte:ready` | Iframe → anfitrión |
| `schulte:result` | Iframe → anfitrión |

El resultado contiene `id`, `date`, `day`, `size`, `mode`, `score`, `errors`, `elapsed` y `daily` (nulo en modo embebido). La versión se incluye en el sobre del mensaje.

El backend anfitrión debe verificar nuevamente los datos, autenticar la sesión, proteger el endpoint mediante CSRF cuando corresponda y aplicar idempotencia por identificador de ronda. El identificador de alumno debe resolverse mediante la sesión, no a partir de parámetros del cliente.

## Privacidad y alcance educativo

La incorporación de la actividad debe respetar las políticas de edad, consentimiento y privacidad aplicables. Se recomienda comenzar con tableros de 3×3 o 4×4. Los resultados representan práctica de búsqueda visual, no una evaluación diagnóstica. La transmisión de datos de menores requiere controles y autorizaciones correspondientes.


## Seguridad de integración

La versión 2.1.0 mantiene el mismo origen como requisito. Los resultados recibidos son métricas de práctica autodeclaradas y no deben utilizarse como calificaciones certificadas. La identidad de estudiantes y el acceso a sus expedientes corresponden a la plataforma anfitriona.

## Compatibilidad 3.0.0

El modo embebido mantiene tableros de 3×3 a 7×7, secuencias originales y el límite de 25 segundos. El sobre de evento conserva los campos de resultado de la distribución anterior. La persistencia por identificador opaco se migra a un almacén IndexedDB independiente. La integración efectiva y la autenticación del anfitrión requieren pruebas en su entorno.
