var express = require('express');
var router = express.Router();
var usuariosController = require('../controllers/usuarios');
var loggedIn = require('../middlewares/auth').loggedIn;

// Registro: público
router.get('/create', usuariosController.create_get);
router.post('/create', usuariosController.create);

// Administración: requiere sesión
router.get('/', loggedIn, usuariosController.list);
router.get('/:id/update', loggedIn, usuariosController.update_get);
router.post('/:id/update', loggedIn, usuariosController.update);
router.post('/:id/delete', loggedIn, usuariosController.delete);

module.exports = router;
