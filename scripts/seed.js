// Carga datos de ejemplo en la base local red_bicicletas
require('dotenv').config();
var mongoose = require('mongoose');
var db = require('../config/db');
var Bicicleta = require('../models/bicicleta');
var Usuario = require('../models/usuario');

var bicis = [
  { code: 1, color: 'rojo', modelo: 'urbana', ubicacion: [-34.6037, -58.3816] },
  { code: 2, color: 'blanca', modelo: 'urbana', ubicacion: [-34.6010, -58.3790] },
  { code: 3, color: 'azul', modelo: 'montaña', ubicacion: [-34.6065, -58.3850] }
];

// Usuario de prueba ya verificado (solo para desarrollo)
var demo = { nombre: 'Usuario Demo', email: 'demo@redbicicletas.com', password: 'demo1234', verificado: true };

db.connect()
  .then(function () { return Bicicleta.deleteMany({}); })
  .then(function () { return Bicicleta.insertMany(bicis); })
  .then(function (docs) { console.log('Bicicletas insertadas: ' + docs.length); })
  .then(function () { return Usuario.deleteOne({ email: demo.email }); })
  .then(function () { return Usuario.create(demo); })
  .then(function (u) { console.log('Usuario demo: ' + u.email + ' / ' + demo.password); })
  .catch(function (err) { console.error(err); process.exitCode = 1; })
  .finally(function () { return mongoose.disconnect(); });
