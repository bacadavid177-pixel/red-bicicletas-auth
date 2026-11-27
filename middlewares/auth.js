var jwt = require('jsonwebtoken');

// Vistas web: si no hay sesión iniciada, redirige al login
function loggedIn(req, res, next) {
  if (req.user) return next();
  console.log('Usuario sin loguearse intentó acceder a ' + req.originalUrl);
  res.redirect('/login');
}

// API: valida el JWT enviado en el header x-access-token o Authorization: Bearer <token>
function validarUsuario(req, res, next) {
  var token = req.headers['x-access-token'];
  var auth = req.headers['authorization'];
  if (!token && auth && auth.indexOf('Bearer ') === 0) token = auth.slice(7);

  if (!token) {
    return res.status(401).json({ status: 'error', message: 'No se envió un token. Autentícate en /api/auth/authenticate', data: null });
  }

  jwt.verify(token, req.app.get('secretKey'), function (err, decoded) {
    if (err) {
      return res.status(401).json({ status: 'error', message: 'Token inválido o expirado: ' + err.message, data: null });
    }
    req.body = req.body || {};
    req.userId = decoded.id;
    next();
  });
}

module.exports = { loggedIn: loggedIn, validarUsuario: validarUsuario };
