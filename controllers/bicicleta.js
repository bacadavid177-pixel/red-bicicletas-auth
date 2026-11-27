var Bicicleta = require('../models/bicicleta');

function ubicacionFrom(body) {
  return [parseFloat(body.lat), parseFloat(body.lng)];
}

exports.bicicleta_list = async function (req, res, next) {
  try {
    var bicis = await Bicicleta.allBicis();
    res.render('bicicletas/index', { bicis: bicis });
  } catch (err) { next(err); }
};

exports.bicicleta_create_get = function (req, res) {
  res.render('bicicletas/create');
};

exports.bicicleta_create_post = async function (req, res, next) {
  try {
    var bici = Bicicleta.createInstance(req.body.code, req.body.color, req.body.modelo, ubicacionFrom(req.body));
    await Bicicleta.add(bici);
    res.redirect('/bicicletas');
  } catch (err) { next(err); }
};

exports.bicicleta_update_get = async function (req, res, next) {
  try {
    var bici = await Bicicleta.findByCode(req.params.code);
    if (!bici) return res.redirect('/bicicletas');
    res.render('bicicletas/update', { bici: bici });
  } catch (err) { next(err); }
};

exports.bicicleta_update_post = async function (req, res, next) {
  try {
    await Bicicleta.updateByCode(req.params.code, {
      code: req.body.code,
      color: req.body.color,
      modelo: req.body.modelo,
      ubicacion: ubicacionFrom(req.body)
    });
    res.redirect('/bicicletas');
  } catch (err) { next(err); }
};

exports.bicicleta_delete_post = async function (req, res, next) {
  try {
    await Bicicleta.removeByCode(req.body.code);
    res.redirect('/bicicletas');
  } catch (err) { next(err); }
};
