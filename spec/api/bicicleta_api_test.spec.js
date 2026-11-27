var mongoose = require('mongoose');
var Bicicleta = require('../../models/bicicleta');
var Usuario = require('../../models/usuario');
var app = require('../../app');
var db = require('../../config/db');

var server;
var base_url;
var token;

describe('Bicicleta API', function () {
  beforeAll(async function () {
    await db.connect();
    await Bicicleta.init();
    await new Promise(function (resolve) {
      server = app.listen(0, function () {
        base_url = 'http://127.0.0.1:' + server.address().port + '/api/bicicletas';
        resolve();
      });
    });

    // Usuario verificado y token JWT para acceder a la API protegida
    await Usuario.deleteMany({});
    await Usuario.create({ nombre: 'Tester', email: 'tester@test.com', password: 'secreto123', verificado: true });
    var authRes = await fetch('http://127.0.0.1:' + server.address().port + '/api/auth/authenticate', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'tester@test.com', password: 'secreto123' })
    });
    token = (await authRes.json()).data.token;
  });

  beforeEach(async function () {
    await Bicicleta.deleteMany({});
  });

  afterAll(async function () {
    await Bicicleta.deleteMany({});
    await Usuario.deleteMany({});
    await new Promise(function (resolve) { server.close(resolve); });
    await mongoose.disconnect();
  });

  function jsonRequest(method, url, body) {
    return fetch(url, {
      method: method,
      headers: { 'Content-Type': 'application/json', 'x-access-token': token },
      body: body ? JSON.stringify(body) : undefined
    });
  }

  describe('GET BICICLETAS /', function () {
    it('Status 200 y lista las bicis guardadas', async function () {
      await Bicicleta.add(Bicicleta.createInstance(1, 'verde', 'urbana', [-34.6, -58.38]));

      var res = await fetch(base_url, { headers: { 'x-access-token': token } });
      expect(res.status).toBe(200);
      var data = await res.json();
      expect(data.bicicletas.length).toBe(1);
      expect(data.bicicletas[0].code).toBe(1);
    });
  });

  describe('POST BICICLETAS /create', function () {
    it('Status 200 y la bici queda en la base', async function () {
      var res = await jsonRequest('POST', base_url + '/create',
        { code: 10, color: 'rojo', modelo: 'urbana', lat: -34.6045, lng: -58.38 });
      expect(res.status).toBe(200);

      var data = await res.json();
      expect(data.bicicleta.color).toBe('rojo');
      expect(data.bicicleta.ubicacion[0]).toBe(-34.6045);
      expect(data.bicicleta.ubicacion[1]).toBe(-58.38);

      var fromDb = await Bicicleta.findByCode(10);
      expect(fromDb).not.toBeNull();
      expect(fromDb.modelo).toBe('urbana');
    });

    it('Status 400 si faltan datos obligatorios', async function () {
      var res = await jsonRequest('POST', base_url + '/create', { code: 11 });
      expect(res.status).toBe(400);
    });
  });

  describe('PUT BICICLETAS /:code/update', function () {
    it('Status 200 y actualiza la bici', async function () {
      await Bicicleta.add(Bicicleta.createInstance(10, 'rojo', 'urbana', [-34.6, -58.38]));

      var res = await jsonRequest('PUT', base_url + '/10/update',
        { color: 'negra', modelo: 'montaña', lat: -34.605, lng: -58.383 });
      expect(res.status).toBe(200);

      var fromDb = await Bicicleta.findByCode(10);
      expect(fromDb.color).toBe('negra');
      expect(fromDb.modelo).toBe('montaña');
      expect(fromDb.ubicacion[0]).toBe(-34.605);
    });

    it('Status 404 si la bici no existe', async function () {
      var res = await jsonRequest('PUT', base_url + '/999/update', { color: 'negra' });
      expect(res.status).toBe(404);
    });
  });

  describe('DELETE BICICLETAS /delete', function () {
    it('Status 204 y la bici se elimina de la base', async function () {
      await Bicicleta.add(Bicicleta.createInstance(10, 'rojo', 'urbana', [-34.6, -58.38]));

      var res = await jsonRequest('DELETE', base_url + '/delete', { code: 10 });
      expect(res.status).toBe(204);

      var fromDb = await Bicicleta.findByCode(10);
      expect(fromDb).toBeNull();
    });

    it('Status 404 si la bici no existe', async function () {
      var res = await jsonRequest('DELETE', base_url + '/delete', { code: 999 });
      expect(res.status).toBe(404);
    });
  });

  describe('Sin token', function () {
    it('GET devuelve 401 si no se envía token', async function () {
      var res = await fetch(base_url);
      expect(res.status).toBe(401);
      var data = await res.json();
      expect(data.status).toBe('error');
    });

    it('POST devuelve 401 con un token inválido', async function () {
      var res = await fetch(base_url + '/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-access-token': 'token-falso' },
        body: JSON.stringify({ code: 50, color: 'rojo', modelo: 'urbana', lat: -34.6, lng: -58.38 })
      });
      expect(res.status).toBe(401);
      expect(await Bicicleta.findByCode(50)).toBeNull();
    });
  });
});
