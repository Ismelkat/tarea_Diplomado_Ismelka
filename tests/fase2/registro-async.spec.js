const { test, expect } = require('@playwright/test');
const { RegistroPage } = require('./pages/RegistroPage');

const USUARIO_VALIDO = {
  nombre:   'Ana QA',
  email:    'ana@test.com',
  password: 'Password123',
};

test.describe('Registro de usuario asíncrono', () => {

  test('debe mostrar Procesando al enviar', async ({ page }) => {
    const registro = new RegistroPage(page);
    await registro.goto();
    await registro.registrar(
      USUARIO_VALIDO.nombre,
      USUARIO_VALIDO.email,
      USUARIO_VALIDO.password,
    );
    await expect(registro.statusBox).toContainText('Procesando');
  });

  test('debe mostrar resultado final [POLLING]', async ({ page }) => {
    const registro = new RegistroPage(page);
    await registro.goto();
    await registro.registrar(
      USUARIO_VALIDO.nombre,
      USUARIO_VALIDO.email,
      USUARIO_VALIDO.password,
    );
    await expect(registro.statusBox).toContainText(
      /Usuario Creado Exitosamente|Error al crear usuario/,
      { timeout: 120000 }
    );
  });

  test('flujo completo: Procesando a resultado final', async ({ page }) => {
    const registro = new RegistroPage(page);
    await registro.goto();
    await registro.registrar(
      USUARIO_VALIDO.nombre,
      USUARIO_VALIDO.email,
      USUARIO_VALIDO.password,
    );
    await expect(registro.statusBox).toContainText('Procesando');
    await expect(registro.statusBox).toContainText(
      /Usuario Creado Exitosamente|Error al crear usuario/,
      { timeout: 120000 }
    );
  });

});
