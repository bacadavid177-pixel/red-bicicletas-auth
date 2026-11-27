var jwt = require('jsonwebtoken');
var Usuario = require('../../models/usuario');

// POST /api/auth/authenticate   body: { email, password }
exports.authenticate = async function (req, res, next) {
  try {
    var email = ((req.body && req.body.email) || '').toLowerCase().trim();
    var password = (req.body && req.body.password) || '';
    var usuario = await Usuario.findOne({ email: email });

    if (!usuario || !usuario.validPassword(password)) {
      return res.status(401).json({ status: 'error', message: 'Email o password inválido', data: null });
    }
    if (!usuario.verificado) {
      return res.status(401).json({ status: 'error', message: 'La cuenta no está verificada', data: null });
    }

    var token = jwt.sign({ id: usuario._id }, req.app.get('secretKey'), { expiresIn: '7d' });
    res.status(200).json({
      status: 'ok',
      message: 'Usuario autenticado',
      data: { usuario: { id: usuario._id, nombre: usuario.nombre, email: usuario.email }, token: token }
    });
  } catch (err) { next(err); }
};

// POST /api/auth/forgotPassword   body: { email }
exports.forgotPassword = async function (req, res, next) {
  try {
    var usuario = await Usuario.findOne({ email: ((req.body && req.body.email) || '').toLowerCase().trim() });
    if (!usuario) {
      return res.status(401).json({ status: 'error', message: 'No existe el usuario', data: null });
    }
    await usuario.resetPassword(req.protocol + '://' + req.get('host'));
    res.status(200).json({ status: 'ok', message: 'Se envió un email para restablecer el password', data: null });
  } catch (err) { next(err); }
};
