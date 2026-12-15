# Guion para grabar tu voz

Graba **una nota de voz por bloque** y guárdala en la carpeta `presentation/voz/` con el número del bloque: `01.m4a`, `02.m4a` … `19.m4a` (también sirve .mp3 o .wav).
No necesitas mirar el video ni seguir tiempos: yo pongo cada audio en su escena y ajusto la duración de la escena a tu voz.

Consejos: deja un segundo de silencio al inicio y al final de cada clip, habla con calma, y si te equivocas vuelve a grabar solo ese bloque.

## 01 · Apertura · Portada

*En pantalla:* El video de portada con el título CRUD.

> Hola, soy Duban Cardona. Esto es CRUD, una aplicación web cuyo backend expone servicios REST para crear, leer, actualizar y eliminar datos en una base de datos. En este video les muestro cómo está construida.

## 02 · Nuestra historia

*En pantalla:* Recorriendo la sección Nuestra historia.

> Me especializo en desarrollo backend y tengo más de cinco años de experiencia, por eso este proyecto se enfoca en lo que pasa detrás de la pantalla.

## 03 · Bajo el capó · Introducción

*En pantalla:* El video se abre a pantalla completa y aparecen los cuatro capítulos.

> La sección Bajo el capó explica el sistema en cuatro capítulos: el framework, el ORM, la API REST y la base de datos.

## 04 · 01 · Framework

*En pantalla:* Una petición POST baja por las capas del backend.

> La API corre sobre Node.js con Express 5 y está escrita en TypeScript. Cada recurso es un módulo dividido en capas. Mientras me desplazo, pueden seguir una petición POST a través de ellas: el middleware de seguridad, la autenticación con JWT, el enrutador, el controlador, donde Zod valida el cuerpo, el servicio con las reglas de negocio y el repositorio, que llega a la base de datos a través del ORM.

## 05 · 02 · ORM

*En pantalla:* Aparece el código del modelo y luego la tabla que Sequelize genera.

> Para el acceso a datos uso Sequelize, un ORM o mapeador objeto-relacional. Cada tabla se describe una sola vez como una clase modelo, y al iniciar el servidor, sequelize.sync() crea las tablas y los índices automáticamente. Los repositorios llaman a métodos del modelo como findAll, create, update y destroy, así que en el proyecto no hay SQL escrito a mano, y el ORM escapa cada valor.

## 06 · 03 · API REST

*En pantalla:* El título del capítulo de la API y sus reglas.

> La API REST tiene dieciséis endpoints que siguen un mismo contrato: JSON de entrada y de salida, códigos de estado HTTP estándar y un token Bearer obligatorio para cada escritura.

## 07 · 03 · API REST · Petición en vivo

*En pantalla:* Las tarjetas se deslizan; “Enviar en vivo” llama a GET /api/programs.

> Cada tarjeta muestra una petición curl real y su respuesta. Los endpoints GET públicos se pueden llamar en vivo desde la página, como este, que devuelve un código de estado y un tiempo de respuesta reales.

## 08 · 03 · API REST · Errores

*En pantalla:* El resto de las tarjetas y el formato de error.

> Y cuando algo sale mal, todos los errores tienen la misma forma, con un mensaje para cada campo inválido.

## 09 · 04 · Base de datos

*En pantalla:* Los esquemas de las tablas y el recorrido de la petición.

> Los datos viven en SQLite, una base de datos relacional guardada en un solo archivo local. Sequelize se conecta a ella mediante el driver sqlite3. Hay tres tablas: programs, inquiries y mock_coffees, que guarda los datos de la demo en vivo.

## 10 · Demo en vivo

*En pantalla:* El panel de la demo, la tabla mock_coffees y el panel SQLite en vivo.

> Ahora probemos los servicios REST en vivo. Este panel envía peticiones HTTP reales a la API. Debajo de la tabla, el panel SQLite muestra en tiempo real el SQL exacto que Sequelize ejecuta en la base de datos con cada petición.

## 11 · Demo en vivo · GET

*En pantalla:* GET /api/playground/coffees → 200 OK.

> Primero, una petición GET lee todos los cafés. El servidor responde 200 OK con la lista.

## 12 · Demo en vivo · POST

*En pantalla:* Se escribe un café nuevo y se envía → 201 Created, fila nueva, INSERT INTO mock_coffees.

> Luego, un POST crea un café nuevo con los datos que escribo. La respuesta es 201 Created, la nueva fila aparece en la tabla, y el panel SQLite muestra el INSERT que la guardó en la base de datos.

## 13 · Demo en vivo · PUT

*En pantalla:* Se selecciona la fila nueva y se cambia su precio → 200 OK, UPDATE.

> Con PUT reemplazo todos los campos de esa fila, aquí cambiando su precio. El servidor responde 200 OK, y Sequelize ejecuta un UPDATE solo sobre la columna que cambió.

## 14 · Demo en vivo · Validación

*En pantalla:* Se borra el nombre y se envía → 400 Bad Request, no se ejecuta SQL.

> Si envío datos inválidos, como un nombre vacío, la API los rechaza con un 400 Bad Request, explica qué campo está mal, y la petición nunca llega a la base de datos.

## 15 · Demo en vivo · DELETE

*En pantalla:* Se selecciona una fila y se elimina → 204 No Content, DELETE FROM mock_coffees.

> Una petición DELETE elimina la fila que selecciono. El servidor devuelve 204 No Content, y el panel muestra el DELETE que la borró de SQLite.

## 16 · Demo en vivo · Restaurar

*En pantalla:* “Restaurar datos de prueba” devuelve las filas originales.

> Por último, Restaurar datos de prueba devuelve las filas originales.

## 17 · Consola del estudio

*En pantalla:* “Probar demo” abre la consola; un programa se abre en el formulario.

> La consola del estudio usa la misma API con una sesión de administrador protegida por un JSON Web Token. Desde aquí se pueden crear, editar y eliminar programas.

## 18 · Pruebas automatizadas

*En pantalla:* La salida real de npm test: pasan 37 pruebas.

> Los servicios REST también están cubiertos por treinta y siete pruebas de integración automatizadas, escritas con el test runner de Node y Supertest sobre una base de datos en memoria. Verifican cada operación CRUD, la validación, los errores de autenticación y los encabezados de seguridad, y todas pasan.

## 19 · Cierre

*En pantalla:* La sección de agradecimiento y el pie de página.

> Gracias por ver este video. Así está construida esta API REST, desde la petición en el navegador hasta la fila en la base de datos.
