var express = require('express');
var router = express.Router();
var passport = require('../config/passport');
var Usuario = require('../models/usuario');
var Token = require('../models/token');

var Bicicleta = require('../models/bicicleta');

// Inicio: mapa público con las bicicletas (los datos van embebidos, la API requiere JWT)
router.get('/', async function (req, res, next) {
  try {
    var bicis = await Bicicleta.allBicis().select('code color modelo ubicacion -_id').lean();
    // Escapa "<" para que el JSON no pueda cerrar la etiqueta <script>
    var bicisJson = JSON.stringify(bicis).replace(/</g, '\\u003c');
    res.render('index', { title: 'Express', bicisJson: bicisJson });
  } catch (err) { next(err); }
});

// ---- Login / logout ----
router.get('/login', function (req, res) {
  if (req.user) return res.redirect('/bicicletas');
  res.render('session/login');
});

router.post('/login', function (req, res, next) {
  passport.authenticate('local', function (err, usuario, info) {
    if (err) return next(err);
    if (!usuario) return res.status(401).render('session/login', { info: info, email: req.body.email });
    req.logIn(usuario, function (err) {
      if (err) return next(err);
      res.redirect('/bicicletas');
    });
  })(req, res, next);
});

router.get('/logout', function (req, res, next) {
  req.logout(function (err) {
    if (err) return next(err);
    res.redirect('/login');
  });
});

// ---- Recupero de password ----
router.get('/forgotPassword', function (req, res) {
  res.render('session/forgotPassword');
});

router.post('/forgotPassword', async function (req, res, next) {
  try {
    var usuario = await Usuario.findOne({ email: (req.body.email || '').toLowerCase().trim() });
    if (!usuario) {
      return res.render('session/forgotPassword', { info: { message: 'No existe un usuario con ese email' } });
    }
    await usuario.resetPassword(req.protocol + '://' + req.get('host'));
    res.render('session/forgotPasswordMessage', { email: usuario.email });
  } catch (err) { next(err); }
});

async function usuarioPorResetToken(tokenValue) {
  return Usuario.findOne({
    passwordResetToken: tokenValue,
    passwordResetTokenExpires: { $gt: Date.now() }
  });
}

router.get('/resetPassword/:token', async function (req, res, next) {
  try {
    var usuario = await usuarioPorResetToken(req.params.token);
    if (!usuario) {
      return res.status(400).render('session/message', {
        title: 'Link inválido', message: 'El link para cambiar el password no existe o expiró.'
      });
    }
    res.render('session/resetPassword', { errors: {}, token: req.params.token });
  } catch (err) { next(err); }
});

router.post('/resetPassword', async function (req, res, next) {
  try {
    if (req.body.password !== req.body.confirm_password) {
      return res.render('session/resetPassword', {
        errors: { confirm_password: { message: 'Los passwords no coinciden' } }, token: req.body.token
      });
    }
    var usuario = await usuarioPorResetToken(req.body.token);
    if (!usuario) {
      return res.status(400).render('session/message', {
        title: 'Link inválido', message: 'El link para cambiar el password no existe o expiró.'
      });
    }
    usuario.password = req.body.password;
    usuario.passwordResetToken = undefined;
    usuario.passwordResetTokenExpires = undefined;
    try {
      await usuario.save();
    } catch (err) {
      return res.render('session/resetPassword', { errors: err.errors || {}, token: req.body.token });
    }
    await Token.deleteMany({ token: req.body.token });
    res.render('session/login', { info: { message: 'Password actualizado. Ya puedes iniciar sesión.' }, email: usuario.email });
  } catch (err) { next(err); }
});

module.exports = router;
