Red de Bicicletas - Usuarios, Passport y JWT
============================================

Tercera entrega del curso de desarrollo web con Node.js y Express.

Continúa el proyecto con MongoDB (https://github.com/bacadavid177-pixel/red-bicicletas-mongo)
y agrega:
- registro de usuarios con email de bienvenida y verificación de cuenta,
- login con Passport (estrategia local + sesiones),
- recupero de password por email,
- protección de las vistas (sin sesión -> redirige a /login),
- API REST de bicicletas protegida con JWT.

Tecnologías
-----------
Node.js, Express, Pug, MongoDB + Mongoose, Passport (passport-local),
express-session, bcryptjs, jsonwebtoken, Nodemailer, dotenv, Jasmine, Leaflet.

Instalación y ejecución
-----------------------
    npm install
    copy .env.example .env      # opcional, tiene valores por defecto
    npm run seed                # 3 bicicletas + usuario demo verificado
    npm start                   # http://localhost:3000
    npm run devstart            # con nodemon
    npm test                    # tests de Jasmine

Usuario demo (creado por npm run seed, solo para desarrollo):
    email:    demo@redbicicletas.com
    password: demo1234

Modelos
-------
Usuario (models/usuario.js)
- nombre: String, obligatorio, trim
- email: String, obligatorio, único, lowercase, trim, validado con regex
- password: String, obligatorio, mínimo 6 caracteres, se guarda encriptado con bcrypt (hook pre save)
- passwordResetToken: String
- passwordResetTokenExpires: Date
- verificado: Boolean, por defecto false
- métodos: validPassword(), enviar_email_bienvenida(), resetPassword()

Token (models/token.js)
- _userId: ObjectId con referencia (ref) al modelo Usuario
- token: String, obligatorio
- createdAt: Date, por defecto la fecha de creación, expira a las 12 horas (índice TTL)

Bicicleta (models/bicicleta.js): code, color, modelo, ubicacion.

Emails (mailer/mailer.js)
-------------------------
Se usa Nodemailer. Hay dos modos:
- Sin configuración (por defecto): el email se arma completo y se guarda como
  archivo .eml en la carpeta emails/ (se abre con Outlook o cualquier cliente de
  correo). La consola muestra el destinatario, el asunto y el link.
- Con SMTP: definir SMTP_HOST, SMTP_PORT, SMTP_USER y SMTP_PASS en .env
  (por ejemplo una cuenta gratuita de https://ethereal.email). La consola
  muestra el link de vista previa de Ethereal.

Emails que envía el proyecto:
- Bienvenida al registrarse, con el link de verificación /token/confirmation/:token
- Recupero de password, con el link /resetPassword/:token (vence en 1 hora)

Passport (config/passport.js)
-----------------------------
- LocalStrategy con usernameField "email". Mensajes de error distintos para
  email inexistente, password incorrecto y cuenta no verificada.
- serializeUser: guarda solo el id del usuario en la sesión.
- deserializeUser: busca el usuario por id en MongoDB en cada request.

Vistas
------
- /login                        login (views/session/login.pug)
- /logout                       cierra la sesión
- /forgotPassword               pedir link de recupero
- /resetPassword/:token         nuevo password
- /usuarios/create              registro (público)
- /usuarios                     listado de usuarios (requiere login)
- /bicicletas                   CRUD de bicicletas (requiere login)
- /token/confirmation/:token    verifica la cuenta

Si se escribe directamente /bicicletas o /usuarios en el navegador sin haber
iniciado sesión, el middleware loggedIn (middlewares/auth.js) redirige a /login.

API con JWT
-----------
Autenticación:
    POST /api/auth/authenticate      body: { "email": "...", "password": "..." }
      200 -> { status: "ok", data: { usuario, token } }
      401 -> { status: "error", message: "Email o password inválido" }
    POST /api/auth/forgotPassword    body: { "email": "..." }

Bicicletas (requieren el header x-access-token: <token>, o Authorization: Bearer <token>):
    GET    /api/bicicletas
    POST   /api/bicicletas/create         { code, color, modelo, lat, lng }
    PUT    /api/bicicletas/:code/update   { color, modelo, lat, lng }
    DELETE /api/bicicletas/delete         { code }

Sin token o con un token inválido la respuesta es 401:
    { "status": "error", "message": "No se envió un token. ...", "data": null }

Postman
-------
Importar postman/red-bicicletas.postman_collection.json y ejecutar en orden:
1. Auth - credenciales correctas: devuelve el token y lo guarda en la variable {{token}}
2. Auth - credenciales incorrectas: 401
3. Bicicletas sin token: 401
4. Listar / Crear / Actualizar / Eliminar bicicleta usando el token

Tests (npm test)
----------------
- spec/models/bicicleta_test.spec.js   modelo Bicicleta con persistencia
- spec/models/usuario_test.spec.js     password encriptado, validaciones, email único,
                                       Token con referencia al usuario, resetPassword
- spec/api/bicicleta_api_test.spec.js  cada operación de la API con token, y 401 sin token
- spec/api/auth_api_test.spec.js       credenciales correctas e incorrectas, cuenta no
                                       verificada, redirección al login, login web

Los tests usan la base red_bicicletas_test.
