var mongoose = require('mongoose');
var Schema = mongoose.Schema;

// Esquema de Bicicleta persistido en MongoDB (colección "bicicletas")
var bicicletaSchema = new Schema({
  code: { type: Number, required: true, unique: true, index: true },
  color: { type: String, required: true },
  modelo: { type: String, required: true },
  ubicacion: {
    type: [Number], // [latitud, longitud]
    index: { type: '2dsphere', sparse: true }
  }
});

bicicletaSchema.statics.createInstance = function (code, color, modelo, ubicacion) {
  return new this({ code: code, color: color, modelo: modelo, ubicacion: ubicacion });
};

bicicletaSchema.methods.toString = function () {
  return 'code: ' + this.code + ' | color: ' + this.color;
};

bicicletaSchema.statics.allBicis = function () {
  return this.find({}).sort({ code: 1 });
};

bicicletaSchema.statics.add = function (aBici) {
  return this.create(aBici);
};

bicicletaSchema.statics.findByCode = function (aCode) {
  return this.findOne({ code: aCode });
};

bicicletaSchema.statics.updateByCode = function (aCode, data) {
  return this.findOneAndUpdate({ code: aCode }, data, { new: true, runValidators: true });
};

bicicletaSchema.statics.removeByCode = function (aCode) {
  return this.deleteOne({ code: aCode });
};

module.exports = mongoose.model('Bicicleta', bicicletaSchema);
