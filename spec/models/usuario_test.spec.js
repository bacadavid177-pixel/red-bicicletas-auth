var db = require('../../config/db');
var Usuario = require('../../models/usuario');
var Token = require('../../models/token');

describe('Testing Usuarios (modelo con persistencia en MongoDB)', function () {
  beforeAll(async function () {
    await db.connect();
    await Usuario.init(); // índice único de email
  });

  beforeEach(async function () {
    await Usuario.deleteMany({});
    await Token.deleteMany({});
  });

  afterAll(async function () {
    await Usuario.deleteMany({});
    await Token.deleteMany({});
  });

  it('guarda el password encriptado y valida credenciales', async function () {
    var u = await Usuario.create({ nombre: 'Ana', email: 'ana@test.com', password: 'secreto123' });

    expect(u.password).not.toBe('secreto123');
    expect(u.validPassword('secreto123')).toBeTrue();
    expect(u.validPassword('otro')).toBeFalse();
    expect(u.verificado).toBeFalse();
  });

  it('exige email válido y password de al menos 6 caracteres', async function () {
    await expectAsync(Usuario.create({ nombre: 'Ana', email: 'no-es-email', password: 'secreto123' })).toBeRejected();
    await expectAsync(Usuario.create({ nombre: 'Ana', email: 'ana@test.com', password: '123' })).toBeRejected();
  });

  it('no permite dos usuarios con el mismo email', async function () {
    await Usuario.create({ nombre: 'Ana', email: 'ana@test.com', password: 'secreto123' });
    await expectAsync(Usuario.create({ nombre: 'Otra', email: 'ANA@test.com', password: 'secreto123' })).toBeRejected();
  });

  it('enviar_email_bienvenida crea un Token que referencia al usuario', async function () {
    var u = await Usuario.create({ nombre: 'Ana', email: 'ana@test.com', password: 'secreto123' });
    var token = await u.enviar_email_bienvenida('http://localhost:3000');

    var fromDb = await Token.findOne({ token: token.token });
    expect(fromDb._userId.toString()).toBe(u._id.toString());
    expect(fromDb.createdAt instanceof Date).toBeTrue();
  });

  it('resetPassword guarda passwordResetToken y su vencimiento', async function () {
    var u = await Usuario.create({ nombre: 'Ana', email: 'ana@test.com', password: 'secreto123' });
    await u.resetPassword('http://localhost:3000');

    var fromDb = await Usuario.findById(u._id);
    expect(fromDb.passwordResetToken).toBeTruthy();
    expect(fromDb.passwordResetTokenExpires.getTime()).toBeGreaterThan(Date.now());
    expect(fromDb.validPassword('secreto123')).toBeTrue(); // el password no se re-encripta
  });
});
