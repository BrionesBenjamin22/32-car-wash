# Configuración de 32 CarWash

## Recursos preparados

- Proyecto Pages: `32-car-wash`, conectado a `BrionesBenjamin22/32-car-wash`, rama `main`.
- URL de Pages: https://32-car-wash.pages.dev
- Dominio final: https://32carwash.com
- Dominios asociados a Pages: `32carwash.com` y `www.32carwash.com`.
- Plan de la zona: Free Website, precio informado por la API: USD 0.
- Panel Pages: https://dash.cloudflare.com/aaad6eee939cee16702d0327c0e13419/pages/view/32-car-wash
- Panel DNS: https://dash.cloudflare.com/aaad6eee939cee16702d0327c0e13419/32carwash.com/dns/records

La zona y los certificados de ambos dominios quedaron activos el 11/12/2026 después del cambio de nameservers. Se verificó HTTPS 200 en la raíz y redirección 301 de WWW conservando ruta y query. Los despliegues Git están habilitados; el JSON inicial de creación conserva la pausa usada durante la preparación.

## GoDaddy: cambio de nameservers

En el dominio `32carwash.com`, abrir DNS / Servidores de nombres, elegir servidores personalizados y reemplazar los actuales por estos dos valores exactos:

```text
frank.ns.cloudflare.com
kenia.ns.cloudflare.com
```

Guardar el cambio. Para este esquema no se configura una redirección de GoDaddy ni se pega la URL completa como registro A. La delegación lleva la administración DNS a Cloudflare, donde ya están preparados los registros del sitio. El dominio sigue registrado en GoDaddy.

Antes de guardar, comparar los registros del panel de GoDaddy con el inventario siguiente. Si existen otros registros, especialmente de correo o verificaciones, copiarlos a Cloudflare. El escaneo público no puede enumerar todos los nombres DNS posibles. La consulta DS no devolvió registros durante la preparación; si se activa DNSSEC en GoDaddy antes de migrar, coordinar la retirada del DS antiguo y después la configuración DNSSEC de Cloudflare.

## Registros Cloudflare preparados

| Tipo | Nombre | Destino/contenido | Proxy |
| --- | --- | --- | --- |
| CNAME | `@` | `32-car-wash.pages.dev` | Activado |
| CNAME | `www` | `32-car-wash.pages.dev` | Activado |
| TXT | `_dmarc` | `v=DMARC1; p=quarantine; adkim=r; aspf=r; rua=mailto:dmarc_rua@onsecureserver.net;` | No aplica |
| CNAME | `_domainconnect` | `_domainconnect.gd.domaincontrol.com` | Desactivado |

El escaneo inicial del 11/12/2026 detectó en GoDaddy dos A de la raíz (`3.33.130.190`, `15.197.148.33`), `www` como CNAME a la raíz y los registros DMARC/DomainConnect anteriores. En Cloudflare se preparan los CNAME de Pages en lugar de los A anteriores; no se modificaron los registros ni los nameservers de GoDaddy desde esta implementación. Las consultas públicas no devolvieron MX, TXT de la raíz, AAAA, CAA ni DS; esto no reemplaza revisar el panel del registrador.

## Seguridad y redirecciones

Ya se configuraron Always Use HTTPS y la regla 301 de `www` al dominio raíz, conservando ruta y query. La redirección excluye `/.well-known/` para permitir la validación y renovación de certificados. Se verificó la disponibilidad del Free Managed Ruleset y DDoS L7. Se mantiene la caché administrada; no hay Cache Everything ni analytics insertado.

Después de activar la zona, Cloudflare intentó insertar su beacon automático de Web Analytics, bloqueado por la CSP de recursos locales. Se excluyó explícitamente esta zona mediante RUM: sitio `3e644ab248e74759a9f2c6c3bc7fbb57`, `auto_install=true`, `ruleset.enabled=false`. Esa combinación deshabilita la inserción automática; no ampliar la CSP para admitir el beacon. Ver el [procedimiento oficial de exclusión](https://blog.cloudflare.com/the-rum-diaries-enabling-web-analytics-by-default/#opting-out).

La cuenta Cloudflare informó MFA desactivado durante la preparación. Activarlo desde el perfil y revisar también MFA de GitHub y GoDaddy. No se cambia ese ajuste de identidad de forma automática.

Después de activar DNS y verificar HTTPS en ambos dominios, habilitar HSTS inicialmente sin subdominios ni preload, y configurar el redirect del hostname principal `32-car-wash.pages.dev` hacia el dominio final con Bulk Redirects. Conservar previews sin redirigir y con noindex. Estas dos acciones esperan a que el dominio final funcione para evitar redirigir a un destino todavía no disponible.

## Comprobación

```powershell
Resolve-DnsName 32carwash.com -Type NS
curl.exe -I https://32carwash.com
curl.exe -I https://www.32carwash.com/prueba?origen=configuracion
curl.exe -I https://32carwash.com/ruta-inexistente
curl.exe -I https://32carwash.com/api/v1/catalog
```

Los NS deben ser los dos de Cloudflare. La raíz debe responder 200; WWW, 301 al mismo path/query en la raíz; las rutas inexistentes y la API retirada, 404. Verificar certificados, cabeceras, catálogo y fichas Tiendanube. Los detalles de build, pruebas, prerender, mantenimiento y recuperación están en [DEPLOYMENT.md](DEPLOYMENT.md).
