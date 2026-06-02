class RegistroPage {
  constructor(page) {
    this.page = page;
    this.inputNombre   = page.locator('#nombre');
    this.inputEmail    = page.locator('#email');
    this.inputPassword = page.locator('#password');
    this.btnRegistrar  = page.locator('#btn-registrar');
    this.statusBox     = page.locator('#status-box');
  }

  async goto() {
    await this.page.goto('/');
  }

  async llenarFormulario(nombre, email, password) {
    await this.inputNombre.fill(nombre);
    await this.inputEmail.fill(email);
    await this.inputPassword.fill(password);
  }

  async enviarFormulario() {
    await this.btnRegistrar.click();
  }

  async registrar(nombre, email, password) {
    await this.llenarFormulario(nombre, email, password);
    await this.enviarFormulario();
  }

  async esperarEstado(textoEsperado, timeoutMs = 60000) {
    await this.statusBox
      .filter({ hasText: textoEsperado })
      .waitFor({ state: 'visible', timeout: timeoutMs });
  }
}

module.exports = { RegistroPage };
