var db = require('../../config/db');
var Bicicleta = require('../../models/bicicleta');

describe('Testing Bicicletas (modelo con persistencia en MongoDB)', function () {
  beforeAll(async function () {
    await db.connect();
    await Bicicleta.init(); // asegura los índices (code único)
  });

  beforeEach(async function () {
    await Bicicleta.deleteMany({});
  });

  afterAll(async function () {
    await Bicicleta.deleteMany({});
  });

  describe('Bicicleta.createInstance', function () {
    it('crea una instancia de Bicicleta', function () {
      var bici = Bicicleta.createInstance(1, 'verde', 'urbana', [-34.5, -54.1]);

      expect(bici.code).toBe(1);
      expect(bici.color).toBe('verde');
      expect(bici.modelo).toBe('urbana');
      expect(bici.ubicacion[0]).toEqual(-34.5);
      expect(bici.ubicacion[1]).toEqual(-54.1);
    });
  });

  describe('Bicicleta.allBicis', function () {
    it('comienza vacía', async function () {
      var bicis = await Bicicleta.allBicis();
      expect(bicis.length).toBe(0);
    });
  });

  describe('Bicicleta.add', function () {
    it('agrega solo una bici', async function () {
      var aBici = new Bicicleta({ code: 1, color: 'verde', modelo: 'urbana', ubicacion: [-34.6, -58.38] });
      await Bicicleta.add(aBici);

      var bicis = await Bicicleta.allBicis();
      expect(bicis.length).toEqual(1);
      expect(bicis[0].code).toEqual(aBici.code);
    });

    it('no permite dos bicis con el mismo code', async function () {
      await Bicicleta.add(Bicicleta.createInstance(1, 'verde', 'urbana', [-34.6, -58.38]));
      await expectAsync(
        Bicicleta.add(Bicicleta.createInstance(1, 'roja', 'urbana', [-34.6, -58.38]))
      ).toBeRejected();
    });
  });

  describe('Bicicleta.findByCode', function () {
    it('devuelve la bici con code 1', async function () {
      var bicis = await Bicicleta.allBicis();
      expect(bicis.length).toBe(0);

      await Bicicleta.add(new Bicicleta({ code: 1, color: 'verde', modelo: 'urbana' }));
      await Bicicleta.add(new Bicicleta({ code: 2, color: 'roja', modelo: 'urbana' }));

      var targetBici = await Bicicleta.findByCode(1);
      expect(targetBici.code).toBe(1);
      expect(targetBici.color).toBe('verde');
      expect(targetBici.modelo).toBe('urbana');
    });

    it('devuelve null si no existe', async function () {
      var targetBici = await Bicicleta.findByCode(99);
      expect(targetBici).toBeNull();
    });
  });

  describe('Bicicleta.updateByCode', function () {
    it('actualiza el color de la bici', async function () {
      await Bicicleta.add(new Bicicleta({ code: 1, color: 'verde', modelo: 'urbana' }));
      var updated = await Bicicleta.updateByCode(1, { color: 'negra' });

      expect(updated.color).toBe('negra');
      var fromDb = await Bicicleta.findByCode(1);
      expect(fromDb.color).toBe('negra');
    });
  });

  describe('Bicicleta.removeByCode', function () {
    it('elimina la bici con code 1', async function () {
      await Bicicleta.add(new Bicicleta({ code: 1, color: 'verde', modelo: 'urbana' }));
      await Bicicleta.add(new Bicicleta({ code: 2, color: 'roja', modelo: 'urbana' }));

      var result = await Bicicleta.removeByCode(1);
      expect(result.deletedCount).toBe(1);

      var bicis = await Bicicleta.allBicis();
      expect(bicis.length).toBe(1);
      expect(bicis[0].code).toBe(2);
    });
  });
});
