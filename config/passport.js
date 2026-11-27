var passport = require('passport');
var LocalStrategy = require('passport-local').Strategy;
var Usuario = require('../models/usuario');

// Estrategia local: login con email y password
passport.use(new LocalStrategy(
  { usernameField: 'email', passwordField: 'password' },
  async function (email, password, done) {
    try {
      var usuario = await Usuario.findOne({ email: (email || '').toLowerCase().trim() });
      if (!usuario) return done(null, false, { message: 'Email no existente o incorrecto' });
      if (!usuario.validPassword(password)) return done(null, false, { message: 'Password incorrecto' });
      if (!usuario.verificado) return done(null, false, { message: 'Debes verificar tu cuenta desde el email de bienvenida' });
      return done(null, usuario);
    } catch (err) {
      return done(err);
    }
  }
));

// Guarda solo el id del usuario en la sesión
passport.serializeUser(function (user, cb) {
  cb(null, user.id);
});

// Recupera el usuario completo a partir del id guardado en la sesión
passport.deserializeUser(async function (id, cb) {
  try {
    var usuario = await Usuario.findById(id);
    cb(null, usuario || false);
  } catch (err) {
    cb(err);
  }
});

module.exports = passport;
