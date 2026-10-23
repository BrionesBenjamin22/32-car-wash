# Alcance del backend

Este repositorio es un sitio estático de React y Vite. No contiene servidor propio, modelos persistentes, rutas, controllers, services, base de datos ni endpoints de historial. La entrega no crea un backend innecesario ni configura servicios de Google Cloud.

## Contratos externos

- Google Maps JavaScript API: consumida en el navegador con @vis.gl/react-google-maps, únicamente con clave pública restringida y coordenadas verificadas. La clave Vite se incorpora al build; no es un secreto de servidor.
- WhatsApp, Instagram, Facebook y mail: enlaces configurables desde src/config/contact.json. La medición permanece como stub local, sin nuevos envíos externos.
- Datos del negocio: src/config/business.ts contiene el contrato tipado. No hay payloads HTTP de alta, edición o baja ni permisos por rol.

## Despliegue y evolución

pnpm build produce dist/, compatible con hosting estático, contenedores y proxy reverso. Un servidor estático puede usar GET / como healthcheck. No se cambió infraestructura ni se desplegó.

Si se agrega administración de contenido, deberán implementarse autenticación, roles, validación, auditoría, versionado, historial y soft delete cuando corresponda en un módulo separado. Esas capacidades no se simulan en esta entrega. No corresponde ejecutar tests backend porque no existe backend; se verifican lint, compilación e interacción del frontend.

La ubicación del destino quedó verificada desde el enlace de Google Maps provisto: latitud -34.8919343 y longitud -57.9590854. No se creó una API key ni se modificó Google Cloud. Sin VITE_GOOGLE_MAPS_API_KEY, el frontend muestra una vista previa de Google Maps incrustada, usando las coordenadas verificadas y sin crear credenciales. La vista previa realiza solicitudes al proveedor desde el navegador; no usa un proxy ni un endpoint propio. Dirección, horario y Cómo llegar siguen disponibles.

El JSON de contacto se incorpora al build como contenido público, sin endpoint ni persistencia adicional. Los validadores de frontend admiten HTTPS en los dominios de Instagram y Facebook, mailto con correo válido y wa.me con número internacional; los destinos vacíos o inválidos no se convierten en enlaces. No se agregaron formularios ni servicios de envío de correo.
