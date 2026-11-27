# Simulador de Comunicación de Datos

Herramienta didáctica para la cátedra de Comunicaciones (UTN FRT). Permite ver paso a paso:

- **CRC**: división de polinomios en módulo 2 (CRC-8, CRC-16, CRC-32 o generador propio).
- **Hamming**: cálculo de bits de paridad y detección/corrección de errores por síndrome.
- **Codificación de línea**: NRZ, NRZ-I, RZ, Manchester, Manchester diferencial, AMI, B8ZS y HDB3, con gráfico de la señal.

Funciona 100 % en el navegador: no usa servidor, no guarda datos y no envía nada a Internet.

## Uso

Abrir `index.html` en el navegador, o visitar la página publicada con GitHub Pages.

## Estructura

```
index.html
css/   estilos.css, fuentes.css
js/    motores (CRC, Hamming, línea, texto), gráfico de señal e interfaz
img/   fachada UTN FRT
fonts/ tipografías locales
```

## Tipografías

Space Grotesk, IBM Plex Mono e IBM Plex Sans, bajo licencia SIL OFL 1.1 (ver `fonts/LICENSE-*.txt`).

## Autores

Lautaro Herrera, Lucía Hidalgo y Lucio Vega.
