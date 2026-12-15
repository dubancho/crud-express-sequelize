import type { Lang } from './index';

/**
 * The API answers in English. In Spanish, the messages it can send are translated here
 * (exact matches first, then patterns for messages that carry an id or a number).
 */
const EXACT_ES: Record<string, string> = {
  'Invalid email or password': 'Correo o contraseña incorrectos',
  'Invalid or expired token': 'Token inválido o expirado',
  'Authentication required': 'Debes iniciar sesión',
  'Validation failed': 'La validación falló',
  'Duplicate value': 'Valor duplicado',
  'Too many requests, please try again later': 'Demasiadas peticiones. Inténtalo más tarde',
  'Malformed JSON body': 'El cuerpo JSON está mal formado',
  'Request body too large': 'El cuerpo de la petición es demasiado grande',
  'Internal server error': 'Error interno del servidor',
  'Thanks! Your inquiry has been received.': '¡Gracias! Recibimos tu mensaje.',
  'Could not reach the server. Please try again.': 'No se pudo conectar con el servidor. Inténtalo de nuevo.',
  'Enter a valid email address': 'Escribe un correo válido',
  'Invalid email address': 'Escribe un correo válido',
  'Name is required': 'El nombre es obligatorio',
  'Name must have at least 2 characters': 'El nombre debe tener al menos 2 caracteres',
  'Name must have at most 80 characters': 'El nombre debe tener máximo 80 caracteres',
  'Email must have at most 160 characters': 'El correo debe tener máximo 160 caracteres',
  'Message is required': 'El mensaje es obligatorio',
  'Tell us a bit more (at least 10 characters)': 'Cuéntanos un poco más (mínimo 10 caracteres)',
  'Message must have at most 1000 characters': 'El mensaje debe tener máximo 1000 caracteres',
  'Number is required': 'El número es obligatorio',
  'Use two digits, e.g. "04"': 'Usa dos dígitos, por ejemplo "04"',
  'Title is required': 'El título es obligatorio',
  'Title must have at least 2 characters': 'El título debe tener al menos 2 caracteres',
  'Title must have at most 80 characters': 'El título debe tener máximo 80 caracteres',
  'Enter a valid http(s) image URL': 'Escribe una URL de imagen http(s) válida',
  'Enter a valid http(s) URL': 'Escribe una URL http(s) válida',
  'URL must have at most 500 characters': 'La URL debe tener máximo 500 caracteres',
  'Items must be a list of texts': 'Los puntos deben ser una lista de textos',
  'Each item needs at least 2 characters': 'Cada punto necesita al menos 2 caracteres',
  'Each item must have at most 120 characters': 'Cada punto debe tener máximo 120 caracteres',
  'Add at least one checklist item': 'Agrega al menos un punto a la lista',
  'Use at most 8 checklist items': 'Usa máximo 8 puntos',
  'Send at least one field to update': 'Envía al menos un campo para actualizar',
  'Name must have at most 60 characters': 'El nombre debe tener máximo 60 caracteres',
  'Origin is required': 'El origen es obligatorio',
  'Origin must have at least 2 characters': 'El origen debe tener al menos 2 caracteres',
  'Origin must have at most 60 characters': 'El origen debe tener máximo 60 caracteres',
  'Price must be a number': 'El precio debe ser un número',
  'Price must be a whole number': 'El precio debe ser un número entero',
  'Price must be at least 1000': 'El precio debe ser al menos 1000',
  'Price must be at most 1000000': 'El precio debe ser máximo 1000000',
  'The playground is full. Reset it to start over.': 'La tabla de prueba está llena. Restáurala para empezar de nuevo.',
};

const PATTERNS_ES: [RegExp, string][] = [
  [/^Program (\d+) not found$/, 'No se encontró el programa $1'],
  [/^Inquiry (\d+) not found$/, 'No se encontró el mensaje $1'],
  [/^Coffee (\d+) not found$/, 'No se encontró el café $1'],
  [/^Roast must be one of/, 'Elige un tueste válido'],
  [/^A program with number (\d+) already exists$/, 'Ya existe un programa con el número $1'],
  [/^Discipline must be one of/, 'Elige una disciplina válida'],
  [/^Route (.+) not found$/, 'No existe la ruta $1'],
  [/^Request failed \((\d+)\)$/, 'La petición falló ($1)'],
  [/^Too small: expected string to have >=(\d+) characters?$/, 'Debe tener al menos $1 caracteres'],
  [/^Invalid option/, 'Opción no válida'],
  [/^Invalid input/, 'Valor no válido'],
];

export function translateApiMessage(message: string, lang: Lang): string {
  if (lang === 'en') return message;
  if (EXACT_ES[message]) return EXACT_ES[message];
  for (const [pattern, replacement] of PATTERNS_ES) {
    if (pattern.test(message)) return message.replace(pattern, replacement);
  }
  return message;
}
