// Los tests usan una base separada para no borrar los datos de red_bicicletas
process.env.NODE_ENV = 'test';
process.env.MONGO_URI = process.env.MONGO_TEST_URI || 'mongodb://127.0.0.1:27017/red_bicicletas_test';
jasmine.DEFAULT_TIMEOUT_INTERVAL = 10000;
