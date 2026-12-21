# Nimbo

Aplicación del tiempo hecha con SvelteKit y Bootstrap. Muestra el tiempo actual, las próximas horas y los próximos 7 días de cualquier lugar, y los colores de la página cambian según el tiempo que hace: soleado, nublado, lluvia, noche o nieve.

**Demo:** https://nimbo-mflores.vercel.app

## Capturas

<p align="center">
  <img src="docs/capturas/madrid.png" width="640" alt="Nimbo mostrando el tiempo actual en Madrid, las próximas horas, los próximos 7 días y los datos del día">
  <img src="docs/capturas/movil.png" width="200" alt="Nimbo en móvil, con el tiempo actual y la previsión por horas">
</p>
<p align="center">
  <img src="docs/capturas/reikiavik.png" width="640" alt="Nimbo mostrando lluvia probable en Reikiavik, con la previsión de 7 días">
</p>

## Qué hace

- Busca cualquier ciudad por su nombre, con sugerencias mientras escribes (se manejan con el ratón o con las flechas y Enter). Si hay varias con el mismo nombre, las ofrece como alternativas.
- Usa la ubicación del navegador si le das permiso y muestra el nombre real del lugar (por ejemplo «Barcelona»), no solo las coordenadas.
- Guarda hasta 8 lugares favoritos con una estrella y los muestra en una barra para volver a ellos con un clic. Se guardan solo en tu navegador.
- Muestra la temperatura, la sensación térmica, el viento, la humedad, el índice UV, la presión y la hora de amanecer y atardecer.
- Previsión por horas con la probabilidad de lluvia, y previsión de 7 días con el rango de temperaturas de cada día.
- Cambia entre °C y °F y recuerda la elección.
- Cada lugar tiene su propia dirección (`/?lat=…&lon=…`), así que se puede guardar o compartir.
- Funciona también sin JavaScript: la página llega renderizada desde el servidor y el buscador es un formulario normal.

## Tecnología

- **SvelteKit 2** con **Svelte 5** (runas) y **TypeScript**.
- **Bootstrap 5.3** para la rejilla y los componentes (navbar, cards, list-group, progress, btn-group). Los colores de cada tiempo se definen como variables CSS que sustituyen a las de Bootstrap.
- **[Open-Meteo](https://open-meteo.com/)** para la previsión y el buscador de lugares. Es gratuito y no necesita clave de API.
- **[Nominatim](https://nominatim.org/)** (OpenStreetMap) para averiguar el nombre del lugar a partir de las coordenadas, porque Open-Meteo no ofrece geocodificación inversa. La consulta la hace el servidor con las coordenadas redondeadas a ~1 km, y el resultado se guarda un día en la CDN.
- Fuentes Bricolage Grotesque y DM Sans alojadas en la propia web (Fontsource), sin llamadas a Google Fonts.
- Despliegue en **Vercel**, con las funciones en París y la página guardada 10 minutos en la CDN (Open-Meteo actualiza cada 15).
- Pruebas con **Vitest** para la conversión de datos, el nombre del lugar y los favoritos.

## Estructura

```
src/
  lib/
    meteo.ts            API de Open-Meteo y conversión de sus datos (códigos WMO, fechas, unidades)
    meteo.test.ts       pruebas de meteo.ts
    unidad.svelte.ts    unidad °C/°F compartida y guardada en el navegador
    sugerencias.ts      navegación con flechas por las sugerencias del buscador
    favoritos.ts        lógica pura de los favoritos (comparar, añadir, quitar, validar)
    favoritos.svelte.ts favoritos compartidos y guardados en el navegador
    components/         Cabecera, Actual, Horas, Semana, Datos, iconos e ilustración
  routes/
    +page.ts            decide el lugar a partir de la URL y carga la previsión
    +page.svelte        página principal
    api/lugar/          nombre del lugar a partir de unas coordenadas (Nominatim)
  app.css               temas de color por tiempo sobre las variables de Bootstrap
```

## Uso en local

Requiere Node.js 24 (Vercel construye con esa versión: `adapter-vercel` aún no admite Node 26).

```sh
npm install
npm run dev       # servidor de desarrollo en http://localhost:5173
npm test          # pruebas (25: conversión de datos, nombre del lugar, favoritos y teclado del buscador)
npm run check     # comprobación de tipos
```

## Créditos

- Datos meteorológicos: [Open-Meteo.com](https://open-meteo.com/), licencia [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- Nombres de lugar: © [colaboradores de OpenStreetMap](https://www.openstreetmap.org/copyright), licencia ODbL, a través de Nominatim.

## Autor

Mario Flores Rodríguez · [Portfolio](https://mfloresr-portfolio.vercel.app) · [GitHub](https://github.com/MFloresr)

## Licencia

[MIT](LICENSE) © 2026 Mario Flores Rodríguez. Los datos meteorológicos tienen su propia licencia (CC BY 4.0, Open-Meteo).
