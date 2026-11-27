var mongoose = require('mongoose');
var bcrypt = require('bcryptjs');
var crypto = require('crypto');
var Token = require('./token');
var mailer = require('../mailer/mailer');

var Schema = mongoose.Schema;
var saltRounds = 10;

var validateEmail = function (email) {
  var re = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
  return re.test(email);
};

var usuarioSchema = new Schema({
  nombre: {
    type: String,
    trim: true,
    required: [true, 'El nombre es obligatorio']
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    required: [true, 'El email es obligatorio'],
    unique: true,
    validate: [validateEmail, 'Por favor ingrese un email válido'],
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Por favor ingrese un email válido']
  },
  password: {
    type: String,
    required: [true, 'El password es obligatorio'],
    minlength: [6, 'El password debe tener al menos 6 caracteres']
  },
  passwordResetToken: String,
  passwordResetTokenExpires: Date,
  verificado: {
    type: Boolean,
    default: false
  }
});

// Encripta el password antes de guardar (solo si cambió)
usuarioSchema.pre('save', async function () {
  if (this.isModified('password')) {
    this.password = await bcrypt.hash(this.password, saltRounds);
  }
});

usuarioSchema.methods.validPassword = function (password) {
  return bcrypt.compareSync(password, this.password);
};

// Crea un token de verificación y envía el email de bienvenida
usuarioSchema.methods.enviar_email_bienvenida = async function (baseUrl) {
  var token = await Token.create({ _userId: this._id, token: crypto.randomBytes(16).toString('hex') });
  var link = baseUrl + '/token/confirmation/' + token.token;

  await mailer.sendMail({
    from: mailer.FROM,
    to: this.email,
    subject: 'Bienvenido a Red de Bicicletas - verificación de cuenta',
    text: 'Hola ' + this.nombre + ',\n\n' +
      'Gracias por registrarte en Red de Bicicletas.\n' +
      'Para verificar tu cuenta haz click en este link:\n\n' + link + '\n',
    html: '<p>Hola <b>' + this.nombre + '</b>,</p>' +
      '<p>Gracias por registrarte en Red de Bicicletas.</p>' +
      '<p>Para verificar tu cuenta haz click en este link:</p>' +
      '<p><a href="' + link + '">' + link + '</a></p>'
  });
  return token;
};

// Genera un token de recupero de password (1 hora) y envía el email
usuarioSchema.methods.resetPassword = async function (baseUrl) {
  var token = await Token.create({ _userId: this._id, token: crypto.randomBytes(16).toString('hex') });
  this.passwordResetToken = token.token;
  this.passwordResetTokenExpires = Date.now() + 3600000;
  await this.save();

  var link = baseUrl + '/resetPassword/' + token.token;
  await mailer.sendMail({
    from: mailer.FROM,
    to: this.email,
    subject: 'Red de Bicicletas - recupero de password',
    text: 'Hola ' + this.nombre + ',\n\n' +
      'Para cambiar tu password haz click en este link (válido por 1 hora):\n\n' + link + '\n',
    html: '<p>Hola <b>' + this.nombre + '</b>,</p>' +
      '<p>Para cambiar tu password haz click en este link (válido por 1 hora):</p>' +
      '<p><a href="' + link + '">' + link + '</a></p>'
  });
  return token;
};

module.exports = mongoose.model('Usuario', usuarioSchema);
