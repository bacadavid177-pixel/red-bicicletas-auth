var Usuario = require('../../models/usuario');
var app = require('../../app');
var db = require('../../config/db');

var server;
var base_url;

describe('Auth API (JWT)', function () {
  beforeAll(async function () {
    await db.connect();
    await Usuario.init();
    await new Promise(function (resolve) {
      server = app.listen(0, function () {
        base_url = 'http://127.0.0.1:' + server.address().port;
        resolve();
      });
    });
  });

  beforeEach(async function () {
    await Usuario.deleteMany({});
    await Usuario.create({ nombre: 'Verificado', email: 'ok@test.com', password: 'secreto123', verificado: true });
    await Usuario.create({ nombre: 'Pendiente', email: 'pendiente@test.com', password: 'secreto123' });
  });

  afterAll(async function () {
    await Usuario.deleteMany({});
    await new Promise(function (resolve) { server.close(resolve); });
  });

  function authenticate(body) {
    return fetch(base_url + '/api/auth/authenticate', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
    });
  }

  it('credenciales correctas devuelven 200 y un token', async function () {
    var res = await authenticate({ email: 'ok@test.com', password: 'secreto123' });
    expect(res.status).toBe(200);
    var data = await res.json();
    expect(data.data.token).toBeTruthy();

    var bicis = await fetch(base_url + '/api/bicicletas', { headers: { 'x-access-token': data.data.token } });
    expect(bicis.status).toBe(200);
  });

  it('password incorrecto devuelve 401 y no entrega token', async function () {
    var res = await authenticate({ email: 'ok@test.com', password: 'equivocado' });
    expect(res.status).toBe(401);
    var data = await res.json();
    expect(data.data).toBeNull();
  });

  it('usuario no verificado devuelve 401', async function () {
    var res = await authenticate({ email: 'pendiente@test.com', password: 'secreto123' });
    expect(res.status).toBe(401);
  });

  it('las vistas protegidas redirigen al login sin sesión', async function () {
    var res = await fetch(base_url + '/bicicletas', { redirect: 'manual' });
    expect(res.status).toBe(302);
    expect(res.headers.get('location')).toBe('/login');
  });

  it('login web con credenciales correctas inicia sesión y permite ver /bicicletas', async function () {
    var login = await fetch(base_url + '/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'email=ok%40test.com&password=secreto123',
      redirect: 'manual'
    });
    expect(login.status).toBe(302);
    expect(login.headers.get('location')).toBe('/bicicletas');

    var cookie = login.headers.get('set-cookie').split(';')[0];
    var page = await fetch(base_url + '/bicicletas', { headers: { cookie: cookie }, redirect: 'manual' });
    expect(page.status).toBe(200);
  });

  it('login web con password incorrecto muestra error (401)', async function () {
    var login = await fetch(base_url + '/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'email=ok%40test.com&password=mal',
      redirect: 'manual'
    });
    expect(login.status).toBe(401);
    expect(await login.text()).toContain('Password incorrecto');
  });
});
