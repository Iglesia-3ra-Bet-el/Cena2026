# Encuentra tu mesa

Página web para que los invitados de un evento consulten qué mesa tienen asignada. Se comparte por un enlace de WhatsApp o un código QR. No requiere registro, inicio de sesión ni instalar nada.

Funciona con HTML, CSS y JavaScript puro, sin servidores, sin bases de datos y sin costo. Se aloja gratis en GitHub Pages.

## Qué contiene

```
index.html          La página que ven los invitados
style.css           Colores y diseño
script.js           Buscador inteligente y funcionamiento de la página
invitados.js        Lista de invitados y textos del evento (lo único que cambia)
admin/              Herramienta para importar invitados desde Excel (solo para ti)
  importar.html
  importar.js
  importar.css
  plantilla_invitados.xlsx
  lib/              Lector de Excel incluido (SheetJS, licencia Apache 2.0)
```

La carpeta `admin` es para preparar el evento. Los invitados no la necesitan.

---

## 1. Personalizar el evento

Abre `invitados.js` con el Bloc de notas (o cualquier editor de texto) y cambia el bloque `evento`:

```js
const evento = {
  nombre: "Iglesia 3ra Bet-el",
  detalle: "Cena Navideña",
  fecha: "20 de diciembre",
  mensaje: "Escribe tu nombre y te mostraremos dónde sentarte."
};
```

Si no quieres la línea de detalle, déjala entre comillas vacías: `detalle: ""`.

Los colores están al inicio de `style.css`, en el bloque `:root`. El diseño actual utiliza verde `#377334`, rojo `#991C1C`, marfil y detalles dorados.

## 2. Cargar los invitados

### Opción A: desde Excel (recomendada para ~100 invitados)

1. Prepara tu Excel con una columna de nombre y otra de mesa. Puedes partir de `admin/plantilla_invitados.xlsx`. También sirve si el nombre y el apellido están en columnas separadas.
2. Abre `admin/importar.html` haciendo doble clic (se abre en tu navegador; funciona sin internet).
3. Elige tu Excel. La herramienta detecta las columnas; si se equivoca, corrígelo en los selectores.
4. Revisa la vista previa. Verás cuántos registros están listos y cuáles tienen problemas:
   - **Nombre vacío**: hay mesa pero falta el nombre.
   - **Sin mesa**: hay nombre pero la mesa está vacía, en 0 o dice “pendiente”.
   - **Repetido**: el mismo nombre con la misma mesa; se conserva solo el primero.
   - **Conflicto**: el mismo nombre con mesas distintas. No se importa ninguno, para evitar mandar a alguien a la mesa equivocada. Corrígelo en el Excel.
5. Elige si quieres **Reemplazar** la lista actual o **Combinar** (agrega los nuevos y actualiza la mesa de los existentes).
6. Pulsa **Revisar y descargar invitados.js**. Verás un resumen de lo que cambiará y tendrás que confirmar. Antes de eso puedes descargar una copia de la lista actual como respaldo.
7. Sustituye el `invitados.js` del proyecto por el archivo descargado.

La herramienta no modifica nada por sí sola: solo genera el archivo. Tu página cambia cuando subes ese archivo (ver sección 4).

### Opción B: a mano

Cada invitado es una línea de `invitados.js`:

```js
const invitados = [
  { id: 1, nombre: "Daniel Antonio Pérez Rodríguez", mesa: 8 },
  { id: 2, nombre: "María Rodríguez", mesa: 5 },
  { id: 3, nombre: "José Antonio Díaz", mesa: 2 },
];
```

- **Cambiar un nombre o una mesa**: edita ese texto.
- **Agregar un invitado**: copia una línea, pégala debajo y cambia el `id` por un número que no se repita.
- **Eliminar un invitado**: borra su línea completa.
- La mesa puede ser un número (`8`) o texto entre comillas (`"VIP"`).
- Cada línea termina con coma y los nombres van entre comillas.

**Dos personas con el mismo nombre**: el buscador mostraría ambas y podrían confundirse. Distínguelas en el nombre, por ejemplo “Carlos Gómez (padre)” y “Carlos Gómez (hijo)”.

## 3. Probar antes de publicar

Abre `index.html` con doble clic. Escribe un nombre de la lista y comprueba que aparece la mesa correcta.

---

## 4. Publicar en GitHub Pages (gratis)

### Crear la cuenta y el repositorio

1. Entra a <https://github.com> y crea una cuenta gratuita (o inicia sesión).
2. Arriba a la derecha pulsa **+** y luego **New repository**.
3. En **Repository name** escribe un nombre sin espacios, por ejemplo `mesas`.
4. Marca **Public** (GitHub Pages gratuito necesita repositorio público).
5. Pulsa **Create repository**.

### Subir los archivos

1. En la página del repositorio nuevo, pulsa **uploading an existing file** (o **Add file → Upload files**).
2. Arrastra `index.html`, `style.css`, `script.js`, `invitados.js` y `README.md`.
3. Abajo pulsa **Commit changes**.

La carpeta `admin` es opcional. Puedes dejarla solo en tu computadora y usarla desde ahí, que es lo más sencillo y lo más discreto. Si la subes, quedará accesible en internet (no expone nada más que lo que ya muestra `invitados.js`).

### Activar GitHub Pages

1. En el repositorio, entra a **Settings** (Configuración).
2. En el menú de la izquierda, pulsa **Pages**.
3. En **Source** (o **Build and deployment**) elige **Deploy from a branch**.
4. En **Branch** elige `main` y la carpeta `/ (root)`. Pulsa **Save**.
5. Espera de 1 a 3 minutos y recarga la página de Pages.

### Obtener el enlace público

Arriba en esa misma pantalla aparecerá: *Your site is live at…* con una dirección como:

```
https://TU-USUARIO.github.io/mesas/
```

Ábrela desde tu celular para comprobar que funciona.

### Compartirlo por WhatsApp

Copia el enlace y pégalo en el grupo o chat del evento. WhatsApp mostrará una vista previa con el título de la página.

Para el código QR, usa un creador de QR gratuito, pega tu enlace y descarga la imagen. Elige uno que genere códigos permanentes (que no caduquen) y pruébalo con tu celular antes de imprimirlo en las invitaciones o en la entrada.

### Actualizar las asignaciones

1. Genera el nuevo `invitados.js` (con la herramienta de Excel o a mano).
2. En tu repositorio, entra a `invitados.js` y pulsa el ícono del lápiz (**Edit**) para pegar el contenido nuevo, o usa **Add file → Upload files** y sube el archivo con el mismo nombre para reemplazarlo.
3. Pulsa **Commit changes**.
4. En 1 a 5 minutos el enlace mostrará los cambios. Si en tu teléfono sigues viendo la lista vieja, cierra la pestaña y vuelve a abrir el enlace.

---

## Cómo funciona el buscador

- Ignora mayúsculas, minúsculas y tildes (`jose` encuentra a `José`, `munoz` a `Muñoz`).
- Acepta nombres completos, un solo nombre, nombre y apellido, o solo apellidos, en cualquier orden.
- Busca por el inicio de las palabras (`Dan`) y también por fragmentos (`driguez`).
- Tolera errores pequeños de escritura: letras omitidas, cambiadas o intercambiadas (`Rodrigez`, `Danile`).
- Nunca elige a nadie por su cuenta: siempre muestra las coincidencias y el invitado toca la suya para confirmar. Las coincidencias por parecido solo se ofrecen cuando no hay ninguna exacta, y se presentan como “¿Quisiste decir…?”.

## Búsqueda por voz

El botón del micrófono usa el reconocimiento de voz del navegador, en español. Se oculta solo cuando el navegador no lo ofrece; la búsqueda escrita funciona siempre.

Tenlo en cuenta: en la mayoría de los navegadores (Chrome, Android, Safari) el reconocimiento de voz lo procesa un servicio del propio navegador o del sistema, no esta página. Por eso la voz requiere conexión a internet y puede no estar disponible en algunos teléfonos o navegadores. Eso no afecta al resto de la aplicación, que no hace ninguna solicitud externa.

## Privacidad

`invitados.js` es un archivo público: cualquier persona con el enlace puede leer los nombres y las mesas. No incluyas datos sensibles como teléfonos, correos o documentos. La herramienta de importación solo guarda nombre y mesa y descarta el resto de las columnas del Excel.

## Créditos

La lectura de Excel usa [SheetJS Community Edition](https://sheetjs.com) (Apache 2.0), incluida localmente en `admin/lib`. No se carga desde internet.
