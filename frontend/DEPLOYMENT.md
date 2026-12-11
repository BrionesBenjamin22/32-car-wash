# Publicación en Cloudflare Pages

## Arquitectura y configuración reproducible

El plan aprobado utiliza Pages Free con integración Git del repositorio `BrionesBenjamin22/32-car-wash`, producción desde `main` y publicación exclusiva de `dist/`. No necesita servidor, Functions, Worker personalizado, base de datos, CAPTCHA ni autenticación. Los originales `assets/`, informes `audit/`, pruebas y secretos permanecen fuera del artefacto.

| Ajuste | Producción | Preview |
| --- | --- | --- |
| Comando de build | `pnpm install --frozen-lockfile && pnpm build` | Igual |
| Directorio raíz | Raíz del repositorio | Igual |
| Salida | `dist` | `dist` |
| `VITE_SITE_URL` | `https://32carwash.com` | `https://32carwash.com` |
| `VITE_PUBLICATION_ENV` | `production` | `preview` |
| `NODE_VERSION` | `22` | `22` |
| `PNPM_VERSION` | `10.33.2` | `10.33.2` |
| `SKIP_DEPENDENCY_INSTALL` | `1` | `1` |

`SKIP_DEPENDENCY_INSTALL` evita la instalación automática duplicada. El repositorio fija Node 22 en `.node-version`, `.nvmrc` y `engines`, y pnpm 10.33.2 en `packageManager`. Conservar el lockfile. Referencia: [entorno de build de Pages](https://developers.cloudflare.com/pages/configuration/build-image/).

Operar Cloudflare con `cf`; este proyecto no contiene configuración Wrangler. Verificar `cf --version`, `cf auth whoami`, los comandos disponibles con `--help`/`cf schema` y previsualizar las escrituras con `--dry-run`. No incluir tokens, sesiones o archivos de autenticación en Git o logs. Si la versión instalada carece de comandos Pages, informar esa limitación y resolver el acceso compatible antes de crear un proyecto de otro tipo. `cf deploy` crea/publica Workers y no sustituye una integración Pages Git.

La primera conexión Git puede exigir instalar/autorizar la app de Cloudflare en GitHub con acceso únicamente a este repositorio. No crear un proyecto Direct Upload si el objetivo es integración Git: el tipo de conexión condiciona el flujo posterior. En esta sesión el usuario autorizó expresamente ejecutar los commits restantes y el push.

La especificación inicial revisada está en `cloudflare-pages.json`. Usa Git y pausa los despliegues automáticos durante la preparación para evitar publicar el estado anterior del remoto. `cloudflare-zone.json` conserva los registros y la regla WWW aplicados a la zona nueva. Los scripts siguientes permiten previsualizar las solicitudes usando cf 1.1.0 y una versión Node compatible sin modificar la instalación global:

```powershell
pnpm --use-node-version=22.23.0 --package=cf@1.1.0 dlx node scripts/configure-pages.mjs
pnpm --use-node-version=22.23.0 --package=cf@1.1.0 dlx node scripts/configure-zone.mjs
```

Agregar `--apply` solo para el alta inicial revisada. Son scripts de creación, no conciliadores idempotentes: antes de reutilizarlos, consultar los recursos existentes. El proyecto y la zona ya están creados; las modificaciones posteriores deben usar los comandos de edición adecuados. Tras validar el árbol local se habilitan los despliegues Git y se ejecuta el push autorizado.

## Artefacto y cabeceras

`pnpm build` ejecuta TypeScript, Vite y prerender. El HTML incluye contenido comercial sin JavaScript. Producción genera canonical, sitemap, robots con Sitemap, metadata social y JSON-LD Organization/WebSite. Preview emite `noindex,follow` en HTML y `X-Robots-Tag` HTTP, sin sitemap ni JSON-LD; conserva canonical e imagen social del origen configurado. El build falla ante modo inválido o producción sin origen HTTPS.

`public/_headers` se copia y completa durante el prerender: nosniff, referrer policy, DENY, cámara/micrófono/geolocalización deshabilitados y CSP con recursos locales. Solo los estilos admiten inline por compatibilidad con React. Los scripts usan archivos locales y hashes SHA-256 del JSON-LD exacto; no se habilitan `unsafe-inline` ni `unsafe-eval` para scripts. Conexiones de runtime, objetos, iframes y envío de formularios quedan bloqueados. No habilitar inyección de analytics u otros scripts sin revisar esta política.

Revisar también el Web Analytics automático que Cloudflare puede activar al habilitar una zona Free. Para mantener el plan sin scripts externos, excluir la zona de RUM con su procedimiento de opt-out y verificar `ruleset.enabled=false` mediante `cf rum site-info get`. La configuración de analytics del proyecto Pages por sí sola no controla esa inyección de zona. Repetir la prueba CSP en el dominio propio una vez propagado el ajuste.

Pages interpreta `_headers` en respuestas estáticas; Vite preview no lo hace. `tests/helpers/pages-server.mjs` permite comprobarlo localmente, pero el resultado definitivo debe verificarse en Pages. Ver [cabeceras de Pages](https://developers.cloudflare.com/pages/configuration/headers/).

`public/404.html` produce una página accesible con regreso al inicio. Su presencia desactiva el fallback SPA de Pages: tanto `/ruta-inexistente` como `/api/v1/catalog` deben responder HTTP 404. Ver [servicio de archivos y 404](https://developers.cloudflare.com/pages/configuration/serving-pages/).

## Cuenta, dominio y DNS

Habilitar MFA en Cloudflare y GitHub y usar permisos mínimos. Revisar DDoS y el Free Managed Ruleset disponible en la zona. Conservar caché administrada de Pages; evitar una regla general de Cache Everything. Habilitar HTTPS y redirección HTTP. Activar HSTS únicamente después de verificar certificados y HTTPS; comenzar sin `includeSubDomains` ni preload.

1. Inventariar y respaldar DNS existentes: A/AAAA/CNAME, MX, TXT de SPF/DKIM/DMARC y verificaciones, CAA y estado DNSSEC. Preservar correo y servicios ajenos al sitio.
2. Crear/verificar la zona en Cloudflare. Para `32carwash.com` como dominio raíz de Pages se requieren nameservers de Cloudflare. El usuario realizará la configuración en GoDaddy; entregar la URL de Pages y los nameservers exactos asignados, sin inventarlos. Coordinar DNSSEC y cualquier DS anterior antes de cambiar la delegación.
3. Asociar `32carwash.com` y `www.32carwash.com` desde Custom domains del proyecto Pages. Crear solo el CNAME manual sin asociar el dominio al proyecto puede fallar. Esperar validación y certificado. Referencia: [dominios personalizados](https://developers.cloudflare.com/pages/configuration/custom-domains/).
4. Configurar redirección permanente de `www.32carwash.com` a `https://32carwash.com`, preservando ruta y query y excluyendo `/.well-known/` para no interceptar la validación/renovación de certificados. Comprobar HTTP y HTTPS sin bucles. Referencia: [validación de certificados y redirecciones](https://developers.cloudflare.com/ssl/edge-certificates/changing-dcv-method/troubleshooting/#redirection).
5. Redirigir exclusivamente el hostname principal `<proyecto>.pages.dev` hacia el dominio canónico después de verificarlo; conservar previews independientes con noindex. No redirigir todos los subdominios de preview mediante una regla amplia.

No cambiar DNS ajenos al sitio ni reemplazar registros de correo. Antes de modificar delegación o registros activos, comprobar el inventario y el destino concreto.

## Validación y aceptación

```powershell
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
pnpm lint
pnpm test:publication
pnpm build
pnpm test:browser
pnpm security:scan
pnpm audit
pnpm audit --prod
git diff --check
```

`test:browser` termina con `dist/` preview; volver a ejecutar el build con las variables de producción para generar el artefacto indexable. Las pruebas cubren seis anchos, filtros, navegación, comparador, FAQ, imágenes, consola, contenido sin JS, ausencia de solicitudes al backend y cabeceras/CSP/SEO/404 de ambos entornos. Capturas y reportes en `output/playwright/`. El escaneo detecta firmas conocidas, no garantiza ausencia de toda credencial; no lee `.env` ignorados ni imprime coincidencias. Ante una credencial real expuesta, revocarla: borrar el archivo no basta.

Después de publicar, comprobar respuestas reales:

```powershell
Resolve-DnsName 32carwash.com -Type NS
Resolve-DnsName 32carwash.com
Resolve-DnsName www.32carwash.com
curl.exe -I http://32carwash.com
curl.exe -I https://32carwash.com
curl.exe -I https://www.32carwash.com/prueba?origen=verificacion
curl.exe -I https://32carwash.com/ruta-inexistente
curl.exe -I https://32carwash.com/api/v1/catalog
curl.exe https://32carwash.com/robots.txt
curl.exe https://32carwash.com/sitemap.xml
```

Aceptar cuando HTTPS, redirecciones, cabeceras, 404 y SEO sean correctos y las fichas/compra externa funcionen. Verificar también un preview con noindex HTTP y HTML. Confirmar enlaces externos desde un entorno con acceso a Tiendanube; las pruebas locales no completan compras. Repetir la medición de rendimiento del informe visual: su objetivo LCP pendiente no queda resuelto por esta preparación.

Para comprobar una URL ya publicada, definir `TEST_PUBLICATION_URL` y `TEST_PUBLICATION_ENV=production` o `preview` y ejecutar `node tests/verify-publication.mjs`. En ese modo no reconstruye el artefacto ni inicia servidores; prueba las cabeceras reales, CSP, SEO, 404, imágenes, filtros, tres anchos y contenido sin JavaScript.

## Mantenimiento y recuperación

`pnpm maintenance:inspect` escribe un inventario de referencias y candidatos. La limpieza exige `pnpm maintenance:clean -- --apply`, verifica límites del repositorio, rechaza symlinks/junctions y protege secretos, dependencias y trabajo visual. Solo borra el manifiesto explícito; vacía carpetas de abajo hacia arriba incluyendo archivos ocultos. `.pnpm-store` se retira únicamente si no contiene archivos. Una imagen sin importación React no constituye permiso para borrarla; revisar CSS, HTML, prerender y herramientas. Las variantes dinámicas requieren revisión humana.

Ante una regresión, restaurar el último deployment estable desde Pages y verificar dominio, cabeceras, API 404 y enlaces. Corregir después en Git mediante un nuevo commit manual y reconstruir. No reactivar el backend retirado ni sobrescribir cambios visuales para recuperar una publicación.
