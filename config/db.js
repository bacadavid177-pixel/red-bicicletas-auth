var mongoose = require('mongoose');

// Base local por defecto: red_bicicletas. Se puede cambiar con la variable MONGO_URI.
var DEFAULT_URI = 'mongodb://127.0.0.1:27017/red_bicicletas';

function connect(uri) {
  var mongoUri = uri || process.env.MONGO_URI || DEFAULT_URI;
  if (mongoose.connection.readyState !== 0) {
    return Promise.resolve(mongoose.connection);
  }
  return mongoose.connect(mongoUri).then(function () {
    console.log('Conectado a MongoDB: ' + mongoUri);
    return mongoose.connection;
  });
}

module.exports = { connect: connect, DEFAULT_URI: DEFAULT_URI };
