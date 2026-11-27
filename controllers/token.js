var Usuario = require('../models/usuario');
var Token = require('../models/token');

// GET /token/confirmation/:token -> verifica la cuenta del usuario
exports.confirmationGet = async function (req, res, next) {
  try {
    var token = await Token.findOne({ token: req.params.token });
    if (!token) {
      return res.status(400).render('session/message', {
        title: 'Link inválido',
        message: 'No encontramos un usuario con este token. Quizás haya expirado y debas registrarte de nuevo.'
      });
    }
    var usuario = await Usuario.findById(token._userId);
    if (!usuario) {
      return res.status(400).render('session/message', { title: 'Link inválido', message: 'No encontramos un usuario con este token.' });
    }
    if (!usuario.verificado) {
      usuario.verificado = true;
      await usuario.save();
    }
    res.render('session/login', { info: { message: 'Cuenta verificada. Ya puedes iniciar sesión.' }, email: usuario.email });
  } catch (err) { next(err); }
};
