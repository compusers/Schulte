# Control de calidad

## Entorno local

Las pruebas de lógica se ejecutan con Node.js 22. Las pruebas de API requieren PHP 8.1+, Bash y curl; se ejecutan contra un servidor aislado con directorio temporal privado y registros sintéticos.

```bash
node --test tests/*.test.cjs
php -l sync.php
php -l server/validation.php
php tests/validation.test.php
bash tests/sync.test.sh
```

La prueba de navegador utiliza Playwright instalado únicamente en desarrollo:

```bash
npm install --no-save playwright
npx playwright install chromium
node tests/browser.smoke.cjs
```

La prueba abre un servidor HTTP local, carga la distribución, comprueba navegación, cuenta regresiva, selección, persistencia y migración IndexedDB. No requiere servicios externos ni modifica producción. El resultado depende de la ejecución efectiva del navegador.

## Matriz de regresión 3.0.0

- Compatibilidad del motor original y todas las configuraciones nuevas.
- Reglas de desbloqueo, precisión, puntos, XP, duración, fecha y deduplicación.
- Secuencia de partida, finalización por tiempo y rechazo de acciones posteriores.
- Migración, respaldo, alternativa local y aislamiento de credenciales.
- Coherencia de recursos HTML y Service Worker; ausencia de referencias DOM a identificadores inexistentes.
- Audio Web Audio y alternativa WAV.
- API: registro habilitado explícitamente, validación de campos, aislamiento, rotación, revocación y cuotas.
- Navegador: persistencia real, accesibilidad, comportamiento offline, actualización desde 2.2.1 y comprobación física del sonido.

La verificación estática y las simulaciones no sustituyen las pruebas de navegador ni acreditan la publicación en Hostinger. La distribución no incluye automatización remota de pruebas.
