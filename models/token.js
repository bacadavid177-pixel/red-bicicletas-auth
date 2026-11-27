var mongoose = require('mongoose');
var Schema = mongoose.Schema;

// Token de verificación / recupero asociado a un usuario
var tokenSchema = new Schema({
  _userId: { type: Schema.Types.ObjectId, required: true, ref: 'Usuario' },
  token: { type: String, required: true },
  createdAt: { type: Date, required: true, default: Date.now, expires: 43200 } // se borra a las 12 hs
});

module.exports = mongoose.model('Token', tokenSchema);
