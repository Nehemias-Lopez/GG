# Nómada — Negocio Tienda Online Automatizada

Nómada es una herramienta web móvil y minimalista para pasar de una idea de tienda online a una primera prueba de mercado. Guía al usuario por cinco pasos concretos y guarda automáticamente su progreso en el navegador.

## Funciones

1. **Definir cliente ideal**: perfil, problema, canal y valor principal.
2. **Escribir oferta mínima**: producto, promesa, precio y unidades.
3. **Crear lista de prospectos**: contactos y canal de contacto.
4. **Publicar una prueba**: canal, mensaje generado desde la oferta y enlace.
5. **Medir respuestas**: vistas, respuestas, interesados, ventas y aprendizaje.

La aplicación también incluye:

- Progreso persistente por pasos.
- Generador local de mensaje de prueba.
- Lectura automática de métricas.
- Resumen de negocio listo para copiar.
- Diseño responsive mobile-first.
- Persistencia local sin cuenta, backend ni dependencias.

## Uso local

No requiere instalación ni proceso de build. Abre `index.html` directamente o sirve la carpeta:

```bash
python3 -m http.server 4173
```

Después visita `http://localhost:4173`.

## Tecnología

- HTML semántico.
- CSS responsive.
- JavaScript vanilla.
- `localStorage` para persistencia.

## Privacidad

Todos los datos se guardan únicamente en el navegador actual. Reiniciar el proyecto desde el botón superior elimina la información almacenada.
