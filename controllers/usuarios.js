var Usuario = require('../models/usuario');

function baseUrl(req) {
  return req.protocol + '://' + req.get('host');
}

function erroresDe(err) {
  if (err.code === 11000) return { email: { message: 'Ya existe un usuario con ese email' } };
  return err.errors || { general: { message: err.message } };
}

exports.list = async function (req, res, next) {
  try {
    var usuarios = await Usuario.find({}).sort({ nombre: 1 });
    res.render('usuarios/index', { usuarios: usuarios });
  } catch (err) { next(err); }
};

// Registro (público)
exports.create_get = function (req, res) {
  res.render('usuarios/create', { errors: {}, usuario: {} });
};

exports.create = async function (req, res) {
  var datos = { nombre: req.body.nombre, email: req.body.email };
  if (req.body.password !== req.body.confirm_password) {
    return res.render('usuarios/create', {
      errors: { confirm_password: { message: 'Los passwords no coinciden' } }, usuario: datos
    });
  }
  try {
    var nuevo = await Usuario.create({ nombre: req.body.nombre, email: req.body.email, password: req.body.password });
    await nuevo.enviar_email_bienvenida(baseUrl(req));
    res.render('session/message', {
      title: 'Cuenta creada',
      message: 'Te enviamos un email de bienvenida a ' + nuevo.email + ' con el link para verificar tu cuenta.'
    });
  } catch (err) {
    res.render('usuarios/create', { errors: erroresDe(err), usuario: datos });
  }
};

exports.update_get = async function (req, res, next) {
  try {
    var usuario = await Usuario.findById(req.params.id);
    if (!usuario) return res.redirect('/usuarios');
    res.render('usuarios/update', { errors: {}, usuario: usuario });
  } catch (err) { next(err); }
};

exports.update = async function (req, res, next) {
  try {
    var usuario = await Usuario.findById(req.params.id);
    if (!usuario) return res.redirect('/usuarios');
    usuario.nombre = req.body.nombre;
    await usuario.save();
    res.redirect('/usuarios');
  } catch (err) {
    res.render('usuarios/update', { errors: erroresDe(err), usuario: { id: req.params.id, nombre: req.body.nombre } });
  }
};

exports.delete = async function (req, res, next) {
  try {
    await Usuario.findByIdAndDelete(req.body.id);
    res.redirect('/usuarios');
  } catch (err) { next(err); }
};
