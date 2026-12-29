# Utilities — Hoja de ruta del proyecto

**Fecha de registro:** 29 de diciembre de 2026  
**Versión de referencia:** Utilities v2.0  
**Repositorio:** https://github.com/avaldiviezoch/utilities  
**Aplicación:** https://avaldiviezoch.github.io/utilities/

## 1. Objetivo y arquitectura

Construir un portal de herramientas web gratuitas en una sola aplicación, organizado por categorías (Documentos, Imágenes, Texto, Gráficos y Colores), con procesamiento local en el navegador siempre que sea viable.

- Mantener un único HTML principal y una interfaz propia.
- Separar el JavaScript de cada utilidad; no juntar la lógica de todas las herramientas en un archivo. Compartir solo funciones comunes reutilizables.
- Cargar las utilidades bajo demanda y evitar afectar las que ya funcionan.
- Mantener una experiencia responsive para computadora y celular.
- Validar cada herramienta antes de marcarla como completada.
- Las casillas indican el estado del desarrollo: `[x]` implementado y validado; `[ ]` pendiente.

## 2. Documentos — PDF (implementado)

- [x] Imagen a PDF
- [x] Word a PDF
- [x] PDF a imagen
- [x] PDF a Word
- [x] Unir PDF
- [x] Dividir y extraer PDF
- [x] Rotar PDF
- [x] Organizar y eliminar páginas PDF
- [x] Comprimir PDF
- [x] Firmar PDF (firma visual)
- [x] PDF a texto (texto seleccionable, sin OCR)

**Validación:** 15 pruebas funcionales superadas en la versión publicada v2.0 (archivos sintéticos). La conversión Word/PDF puede variar con formatos complejos y la firma visual no constituye una firma digital certificada.

## 3. Imágenes — Ajustes, filtros y efectos

- [ ] Aclarar
- [ ] Blanco/Negro
- [ ] Brillo
- [ ] Brownie
- [ ] Contraste
- [ ] Desenfocar
- [ ] Enfocar
- [ ] Escala de grises
- [ ] Exposición
- [ ] Gamma
- [ ] HSL
- [ ] Intensidad
- [ ] Invertir colores
- [ ] Kodachrome
- [ ] Oscurecer
- [ ] Pixelado
- [ ] Polaroid
- [ ] Relieve
- [ ] Ruido
- [ ] Saturación
- [ ] Sepia
- [ ] Technicolor
- [ ] Tono
- [ ] Vintage

## 4. Imágenes — Manipulación de imágenes

- [ ] Girar imagen
- [ ] Paleta de colores de la imagen
- [ ] Voltear imagen
- [ ] Aumentar el espacio
- [ ] Añadir borde
- [ ] Cambiar imagen
- [ ] Cambiar tamaño
- [ ] Cubrir
- [ ] Círculo de recorte
- [ ] Duplicar
- [ ] Esquinas redondeadas
- [ ] Quitar color
- [ ] Quitar el fondo blanco
- [ ] Recortar
- [ ] Selector de color de imagen
- [ ] Quitar borde
- [ ] Reemplazar color
- [ ] Rellenar píxeles transparentes
- [ ] Simétrico
- [ ] Superposición de cuadrícula
- [ ] Superposición de tablero de ajedrez

## 5. Imágenes — Conversión de imágenes

- [ ] Base64 a imagen
- [ ] Imagen a Base64
- [ ] JPG a PNG
- [ ] JPG a WebP
- [ ] PNG a JPG
- [ ] PNG a WebP
- [ ] WebP a JPG
- [ ] WebP a PNG

## 6. Creador de gráficos

- [ ] Gráfico circular
- [ ] Gráfico de anillos
- [ ] Gráfico de barras apiladas horizontales
- [ ] Gráfico de barras apiladas verticales
- [ ] Gráfico de barras horizontales
- [ ] Gráfico de barras verticales
- [ ] Gráfico de burbujas
- [ ] Gráfico de dispersión
- [ ] Gráfico de línea
- [ ] Gráfico de medio anillo
- [ ] Gráfico de radar
- [ ] Gráfico de área
- [ ] Gráfico de áreas polares

## 7. Colores

- [ ] Aclarar el color
- [ ] Color aleatorio
- [ ] Combinación de colores complementarios de doble división
- [ ] Combinación de colores complementarios divididos
- [ ] Convertir color
- [ ] Desaturar un color
- [ ] Escala de grises un color
- [ ] Esquema de color análogo
- [ ] Esquema de color complementario
- [ ] Esquema de color de la tríada
- [ ] Esquema de color del rectángulo
- [ ] Esquema de color tétrada
- [ ] Invertir un color
- [ ] Mezcla de colores
- [ ] Oscurecer el color
- [ ] Rotar tono de color
- [ ] Saturar un color
- [ ] Selector de color
- [ ] Tintes de color (tints)
- [ ] Tonos de color (shades)
- [ ] Tonos de color (tones)
- [ ] Esquema de color monocromático

**Entrada pendiente de confirmar:** el mensaje original termina con «Quitar color de la im…». Se conserva aquí para no perderla; podría coincidir con «Quitar color» de manipulación de imágenes. No se cuenta como una nueva utilidad hasta aclarar el alcance.

## 8. Texto

Categoría reservada para organizar utilidades de texto y ampliar posteriormente. La herramienta PDF a texto ya está implementada en Documentos/PDF; su ubicación en la navegación podrá definirse al reorganizar la aplicación.

## 9. Orden de trabajo propuesto

1. Organizar la navegación por categorías sin modificar las funciones PDF existentes.
2. Desarrollar el editor de imágenes y sus ajustes, filtros y manipulaciones.
3. Incorporar las conversiones de formatos de imagen y Base64.
4. Desarrollar el creador de gráficos.
5. Incorporar las herramientas de colores y paletas.
6. Definir las nuevas herramientas de texto.

El orden es preliminar; las prioridades se podrán ajustar a medida que se acuerden nuevas funcionalidades. Las denominaciones del listado provienen del pedido del usuario; cuando alguna sea ambigua (por ejemplo, «Cubrir», «Cambiar imagen» o «Simétrico»), precisar su comportamiento al implementarla.
