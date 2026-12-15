/**
 * The narration of the walkthrough video, one entry per beat, in English and Spanish.
 * The recorder holds every beat on screen long enough to read its text aloud,
 * so editing a text here and recording again keeps the video and the script in sync.
 *
 * A " | " splits a text in two: the first part is read while the action is set up,
 * the second once its result is on screen (the recorder presses the button in between).
 */
export const BEATS = [
  {
    id: 'hero',
    section: { en: 'Opening · Hero', es: 'Apertura · Portada' },
    screen: { en: 'The hero video with the CRUD title.', es: 'El video de portada con el título CRUD.' },
    en: "Hi, I'm Duban Cardona. This is CRUD, a web application whose backend exposes REST services to create, read, update and delete data in a database. In this video I'll show you how it's built.",
    es: 'Hola, soy Duban Cardona. Esto es CRUD, una aplicación web cuyo backend expone servicios REST para crear, leer, actualizar y eliminar datos en una base de datos. En este video les muestro cómo está construida.',
  },
  {
    id: 'about',
    section: { en: 'Our story', es: 'Nuestra historia' },
    screen: { en: 'Scrolling through the About section.', es: 'Recorriendo la sección Nuestra historia.' },
    en: 'I specialize in backend development and have more than five years of experience, so this project focuses on what happens behind the screen.',
    es: 'Me especializo en desarrollo backend y tengo más de cinco años de experiencia, por eso este proyecto se enfoca en lo que pasa detrás de la pantalla.',
  },
  {
    id: 'intro',
    section: { en: 'Under the hood · Intro', es: 'Bajo el capó · Introducción' },
    screen: { en: 'The video opens to full screen and the four chapters appear.', es: 'El video se abre a pantalla completa y aparecen los cuatro capítulos.' },
    en: 'The Under the hood section explains the system in four chapters: the framework, the ORM, the REST API and the database.',
    es: 'La sección Bajo el capó explica el sistema en cuatro capítulos: el framework, el ORM, la API REST y la base de datos.',
  },
  {
    id: 'framework',
    section: { en: '01 · Framework', es: '01 · Framework' },
    screen: { en: 'A POST request travels down the layers of the backend.', es: 'Una petición POST baja por las capas del backend.' },
    en: 'The API runs on Node.js with Express 5, written in TypeScript. Each resource is a module split into layers. As I scroll, you can follow a POST request through them: the security middleware, the JWT authentication, the router, the controller, where Zod validates the body, the service with the business rules, and the repository, which reaches the database through the ORM.',
    es: 'La API corre sobre Node.js con Express 5 y está escrita en TypeScript. Cada recurso es un módulo dividido en capas. Mientras me desplazo, pueden seguir una petición POST a través de ellas: el middleware de seguridad, la autenticación con JWT, el enrutador, el controlador, donde Zod valida el cuerpo, el servicio con las reglas de negocio y el repositorio, que llega a la base de datos a través del ORM.',
  },
  {
    id: 'orm',
    section: { en: '02 · ORM', es: '02 · ORM' },
    screen: { en: 'The model code appears, then the table Sequelize generates from it.', es: 'Aparece el código del modelo y luego la tabla que Sequelize genera.' },
    en: 'For data access I use Sequelize, an object-relational mapper. Each table is described once as a model class, and when the server starts, sequelize.sync() creates the tables and indexes automatically. The repositories call model methods such as findAll, create, update and destroy, so there is no hand-written SQL in the project, and the ORM escapes every value.',
    es: 'Para el acceso a datos uso Sequelize, un ORM o mapeador objeto-relacional. Cada tabla se describe una sola vez como una clase modelo, y al iniciar el servidor, sequelize.sync() crea las tablas y los índices automáticamente. Los repositorios llaman a métodos del modelo como findAll, create, update y destroy, así que en el proyecto no hay SQL escrito a mano, y el ORM escapa cada valor.',
  },
  {
    id: 'apiIntro',
    section: { en: '03 · REST API', es: '03 · API REST' },
    screen: { en: 'The API chapter heading and its rules.', es: 'El título del capítulo de la API y sus reglas.' },
    en: 'The REST API has sixteen endpoints that follow a single contract: JSON in and out, standard HTTP status codes, and a Bearer token required for every write.',
    es: 'La API REST tiene dieciséis endpoints que siguen un mismo contrato: JSON de entrada y de salida, códigos de estado HTTP estándar y un token Bearer obligatorio para cada escritura.',
  },
  {
    id: 'apiLive',
    section: { en: '03 · REST API · Live request', es: '03 · API REST · Petición en vivo' },
    screen: { en: 'The endpoint cards slide in; “Send it live” calls GET /api/programs.', es: 'Las tarjetas se deslizan; “Enviar en vivo” llama a GET /api/programs.' },
    en: 'Each card shows a real curl request and its response. Public GET endpoints can be called live from the page, like this one, | which returns a real status code and response time.',
    es: 'Cada tarjeta muestra una petición curl real y su respuesta. Los endpoints GET públicos se pueden llamar en vivo desde la página, como este, | que devuelve un código de estado y un tiempo de respuesta reales.',
  },
  {
    id: 'apiErrors',
    section: { en: '03 · REST API · Errors', es: '03 · API REST · Errores' },
    screen: { en: 'The rest of the cards and the error format.', es: 'El resto de las tarjetas y el formato de error.' },
    en: 'And when something goes wrong, every error has the same shape, with one message for each invalid field.',
    es: 'Y cuando algo sale mal, todos los errores tienen la misma forma, con un mensaje para cada campo inválido.',
  },
  {
    id: 'database',
    section: { en: '04 · Database', es: '04 · Base de datos' },
    screen: { en: 'The table schemas and the request round trip.', es: 'Los esquemas de las tablas y el recorrido de la petición.' },
    en: 'The data lives in SQLite, a relational database stored in a single local file. Sequelize connects to it through the sqlite3 driver. There are three tables: programs, inquiries, and mock_coffees, which holds the data for the live demo.',
    es: 'Los datos viven en SQLite, una base de datos relacional guardada en un solo archivo local. Sequelize se conecta a ella mediante el driver sqlite3. Hay tres tablas: programs, inquiries y mock_coffees, que guarda los datos de la demo en vivo.',
  },
  {
    id: 'demoIntro',
    section: { en: 'Live demo', es: 'Demo en vivo' },
    screen: { en: 'The live demo panel, the mock_coffees table and the live SQLite panel.', es: 'El panel de la demo, la tabla mock_coffees y el panel SQLite en vivo.' },
    en: "Now let's test the REST services live. This panel sends real HTTP requests to the API. Under the table, the SQLite panel shows in real time the exact SQL that Sequelize runs on the database for each request.",
    es: 'Ahora probemos los servicios REST en vivo. Este panel envía peticiones HTTP reales a la API. Debajo de la tabla, el panel SQLite muestra en tiempo real el SQL exacto que Sequelize ejecuta en la base de datos con cada petición.',
  },
  {
    id: 'demoGet',
    section: { en: 'Live demo · GET', es: 'Demo en vivo · GET' },
    screen: { en: 'GET /api/playground/coffees → 200 OK.', es: 'GET /api/playground/coffees → 200 OK.' },
    en: 'First, a GET request reads all the coffees. | The server answers 200 OK with the list.',
    es: 'Primero, una petición GET lee todos los cafés. | El servidor responde 200 OK con la lista.',
  },
  {
    id: 'demoPost',
    section: { en: 'Live demo · POST', es: 'Demo en vivo · POST' },
    screen: { en: 'A new coffee is typed and sent → 201 Created, new row, INSERT INTO mock_coffees.', es: 'Se escribe un café nuevo y se envía → 201 Created, fila nueva, INSERT INTO mock_coffees.' },
    en: 'Next, a POST creates a new coffee with the data I type. | The answer is 201 Created, the new row appears in the table, and the SQLite panel shows the INSERT that saved it in the database.',
    es: 'Luego, un POST crea un café nuevo con los datos que escribo. | La respuesta es 201 Created, la nueva fila aparece en la tabla, y el panel SQLite muestra el INSERT que la guardó en la base de datos.',
  },
  {
    id: 'demoPut',
    section: { en: 'Live demo · PUT', es: 'Demo en vivo · PUT' },
    screen: { en: 'The new row is selected, its price changed → 200 OK, UPDATE.', es: 'Se selecciona la fila nueva y se cambia su precio → 200 OK, UPDATE.' },
    en: 'With PUT I replace every field of that row, here changing its price. | The server answers 200 OK, and Sequelize runs an UPDATE only on the column that changed.',
    es: 'Con PUT reemplazo todos los campos de esa fila, aquí cambiando su precio. | El servidor responde 200 OK, y Sequelize ejecuta un UPDATE solo sobre la columna que cambió.',
  },
  {
    id: 'demoInvalid',
    section: { en: 'Live demo · Validation', es: 'Demo en vivo · Validación' },
    screen: { en: 'The name is erased and sent → 400 Bad Request, no SQL runs.', es: 'Se borra el nombre y se envía → 400 Bad Request, no se ejecuta SQL.' },
    en: 'If I send invalid data, such as an empty name, | the API rejects it with a 400 Bad Request, explains which field is wrong, and the request never reaches the database.',
    es: 'Si envío datos inválidos, como un nombre vacío, | la API los rechaza con un 400 Bad Request, explica qué campo está mal, y la petición nunca llega a la base de datos.',
  },
  {
    id: 'demoDelete',
    section: { en: 'Live demo · DELETE', es: 'Demo en vivo · DELETE' },
    screen: { en: 'A row is selected and deleted → 204 No Content, DELETE FROM mock_coffees.', es: 'Se selecciona una fila y se elimina → 204 No Content, DELETE FROM mock_coffees.' },
    en: 'A DELETE request removes the row I select. | The server returns 204 No Content, and the panel shows the DELETE that removed it from SQLite.',
    es: 'Una petición DELETE elimina la fila que selecciono. | El servidor devuelve 204 No Content, y el panel muestra el DELETE que la borró de SQLite.',
  },
  {
    id: 'demoRestore',
    section: { en: 'Live demo · Restore', es: 'Demo en vivo · Restaurar' },
    screen: { en: '“Restore mock data” brings the original rows back.', es: '“Restaurar datos de prueba” devuelve las filas originales.' },
    en: 'Finally, Restore mock data | puts the original rows back.',
    es: 'Por último, Restaurar datos de prueba | devuelve las filas originales.',
  },
  {
    id: 'console',
    section: { en: 'Studio console', es: 'Consola del estudio' },
    screen: { en: '“Try Demo” opens the console; a program opens in the edit form.', es: '“Probar demo” abre la consola; un programa se abre en el formulario.' },
    en: 'The studio console uses the same API with an administrator session protected by a JSON Web Token. From here, programs can be created, edited and deleted.',
    es: 'La consola del estudio usa la misma API con una sesión de administrador protegida por un JSON Web Token. Desde aquí se pueden crear, editar y eliminar programas.',
  },
  {
    id: 'tests',
    section: { en: 'Automated tests', es: 'Pruebas automatizadas' },
    screen: { en: 'The real output of npm test: 37 tests pass.', es: 'La salida real de npm test: pasan 37 pruebas.' },
    en: "The REST services are also covered by thirty-seven automated integration tests, written with Node's test runner and Supertest against an in-memory database. They check every CRUD operation, validation, authentication errors and the security headers, and all of them pass.",
    es: 'Los servicios REST también están cubiertos por treinta y siete pruebas de integración automatizadas, escritas con el test runner de Node y Supertest sobre una base de datos en memoria. Verifican cada operación CRUD, la validación, los errores de autenticación y los encabezados de seguridad, y todas pasan.',
  },
  {
    id: 'closing',
    section: { en: 'Closing', es: 'Cierre' },
    screen: { en: 'The thank-you section and the footer.', es: 'La sección de agradecimiento y el pie de página.' },
    en: 'Thank you for watching. That is how this REST API is built, from the request in the browser to the row in the database.',
    es: 'Gracias por ver este video. Así está construida esta API REST, desde la petición en el navegador hasta la fila en la base de datos.',
  },
];

/** Comfortable reading pace for narration, in words per second. */
export const WORDS_PER_SECOND = { en: 2.4, es: 2.5 };

/** The parts of a beat's text: one, or two when it has a " | " cue. */
export const parts = (beat, lang) => beat[lang].split(' | ');

/** Seconds a piece of narration needs on screen to be read aloud without rushing. */
export function readingSeconds(text, lang) {
  return text.split(/\s+/).length / WORDS_PER_SECOND[lang] + 0.8;
}

export function narrationSeconds(beat, lang) {
  return parts(beat, lang).reduce((sum, text) => sum + readingSeconds(text, lang), 0.4);
}
