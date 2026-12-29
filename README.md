# Utilities · Herramientas web

Suite web estática, alojada en GitHub Pages. Sin registro y sin un servidor de procesamiento de archivos. Las librerías se cargan desde un CDN al necesitarse.

## Herramientas

- Imagen a PDF y PDF a PNG/JPG.
- Word (DOCX) a PDF visual; PDF a DOCX editable o visual. El diseño complejo, paginación y fuentes pueden variar.
- Unir, dividir, extraer, rotar y organizar páginas PDF.
- Comprimir PDF en modo estructural o rasterizado. Si no se obtiene una reducción, se conserva el original.
- Insertar firma visual, no firma digital certificada.
- Extraer texto seleccionable a TXT; no incluye OCR de escaneos.

- Quitar color de la imagen: selección en la vista previa o por HEX, distancia RGB ajustable, eliminación global y descarga PNG transparente. Hasta 16 MP y 8192 px por lado; GIF estático.

## Arquitectura

Una sola página (`index.html`), navegación por hash y estilos en `css/styles.css`. Cada herramienta tiene su propio módulo en `js/pdf/` o `js/images/`; `js/shared/` contiene exclusivamente funciones reutilizables para la interfaz, archivos, lectura y manipulación PDF. `js/app.js` carga solo el módulo seleccionado.

`tests/index.html` ejecuta pruebas de integración con archivos generados en el navegador. Los documentos del usuario no se usan para las pruebas.

`tests/images.html` prueba la eliminación de color con una imagen sintética.

Para iniciar en local, sirve la carpeta con un servidor estático (por ejemplo, `python -m http.server 8000`) y abre `http://localhost:8000/`. Los PDF protegidos con contraseña necesitan una copia desbloqueada. Límite de entrada: 100 MB por archivo, con límites de lote y resolución para evitar agotar memoria.

