# Vértice Construcciones — sitio web

Página estática (HTML, CSS y JavaScript, sin compilación). Funciona en GitHub Pages tal cual.

## Publicar en GitHub Pages

1. En github.com crea un repositorio nuevo (por ejemplo `vertice-web`), público.
2. En el repositorio, pulsa **Add file → Upload files** y arrastra **todo el contenido** de esta carpeta
   (`index.html`, la carpeta `assets` y el archivo `.nojekyll`). Pulsa **Commit changes**.
   - `.nojekyll` es un archivo oculto: en Finder, pulsa `Cmd + Shift + .` para verlo.
3. Ve a **Settings → Pages**. En *Build and deployment* elige **Deploy from a branch**,
   rama **main**, carpeta **/ (root)**, y guarda.
4. En uno o dos minutos la web estará en `https://TU-USUARIO.github.io/vertice-web/`.

## Conectar tu dominio

1. En **Settings → Pages → Custom domain** escribe tu dominio (por ejemplo `www.tudominio.com`) y guarda.
   GitHub crea un archivo `CNAME` en el repositorio.
2. En el panel donde compraste el dominio, añade estos registros DNS:
   - `www` → registro **CNAME** apuntando a `TU-USUARIO.github.io`
   - `@` (dominio sin www) → cuatro registros **A**:
     `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
3. Cuando GitHub verifique el dominio (de minutos a unas horas), activa **Enforce HTTPS**.

## Antes de publicar una empresa real

- Cambia `hola@vertice.example` por tu correo real en `index.html` (aparece varias veces).
- El formulario abre el programa de correo del visitante. Para recibir los mensajes sin eso,
  usa un servicio gratuito como Formspree y pon su dirección en el `action` del `<form>`.
- Quita del pie la frase «Empresa ficticia de demostración».
- Las cifras, fechas e historia de la página son inventadas: sustitúyelas por las reales.

## Estructura

```
index.html            página
assets/site.css       estilos
assets/site.js        recorrido de cámara y transiciones (GSAP + Lenis)
assets/img/           imágenes (generadas con IA)
assets/vendor/        GSAP, ScrollTrigger y Lenis
assets/logo-mark.svg  icono del logo
```
