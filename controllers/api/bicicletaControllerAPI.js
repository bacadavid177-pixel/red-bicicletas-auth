var Bicicleta = require('../../models/bicicleta');

// GET /api/bicicletas
exports.bicicleta_list = async function (req, res) {
  try {
    var bicis = await Bicicleta.allBicis();
    res.status(200).json({ bicicletas: bicis });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// POST /api/bicicletas/create   body: { code, color, modelo, lat, lng }
exports.bicicleta_create = async function (req, res) {
  try {
    var bici = Bicicleta.createInstance(req.body.code, req.body.color, req.body.modelo,
      [parseFloat(req.body.lat), parseFloat(req.body.lng)]);
    var saved = await Bicicleta.add(bici);
    res.status(200).json({ bicicleta: saved });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// PUT /api/bicicletas/:code/update   body: { color, modelo, lat, lng } (opcionales)
exports.bicicleta_update = async function (req, res) {
  try {
    var data = {};
    if (req.body.color !== undefined) data.color = req.body.color;
    if (req.body.modelo !== undefined) data.modelo = req.body.modelo;
    if (req.body.lat !== undefined && req.body.lng !== undefined) {
      data.ubicacion = [parseFloat(req.body.lat), parseFloat(req.body.lng)];
    }
    var bici = await Bicicleta.updateByCode(req.params.code, data);
    if (!bici) return res.status(404).json({ error: 'No existe una bicicleta con el code ' + req.params.code });
    res.status(200).json({ bicicleta: bici });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// DELETE /api/bicicletas/delete   body: { code }
exports.bicicleta_delete = async function (req, res) {
  try {
    var result = await Bicicleta.removeByCode(req.body.code);
    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'No existe una bicicleta con el code ' + req.body.code });
    }
    res.status(204).send();
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
