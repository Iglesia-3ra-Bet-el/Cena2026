// ============================================================
//  DATOS DEL EVENTO Y DE LOS INVITADOS
//  Puedes editar este archivo a mano o generarlo desde Excel
//  con la herramienta que está en la carpeta "admin".
// ============================================================

// Textos que se muestran en el encabezado de la página.
const evento = {
  nombre: "Iglesia 3ra Bet-el",
  detalle: "Cena Navideña",
  fecha: "20 de diciembre",
  mensaje: "Escribe tu nombre y te mostraremos dónde sentarte."
};

// Un invitado por línea. Reglas:
//  - "id": número único (no se repite).
//  - "nombre": nombre completo tal como quieres que aparezca.
//  - "mesa": número de mesa (también puede ser texto, por ejemplo "VIP").
//  - Cada línea termina con coma.
const invitados = [
  { id: 1, nombre: "Daniel Antonio Pérez Rodríguez", mesa: 8 },
  { id: 2, nombre: "María Rodríguez", mesa: 5 },
  { id: 3, nombre: "José Antonio Díaz", mesa: 2 },
];
