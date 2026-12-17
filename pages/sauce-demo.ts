import { type Page } from '@playwright/test';

export class SauceDemo {
  // Page representa la pestaña. El objeto de página reúne los selectores y acciones de la tienda.
  constructor(private readonly page: Page) {}

  /** Abre la tienda y envía el formulario con el usuario de demostración. */
  async iniciarSesion() {
    await this.page.goto('/');
    await this.page.locator('[data-test="username"]').fill('standard_user');
    await this.page.locator('[data-test="password"]').fill('secret_sauce');
    await this.page.getByRole('button', { name: 'Login', exact: true }).click();
  }

  /** Agrega un producto con el identificador estable de su botón. */
  async agregarProducto(id: string) {
    await this.page.locator(`[data-test="add-to-cart-${id}"]`).click();
  }

  /** Abre el carrito desde la barra superior. */
  async abrirCarrito() {
    await this.page.locator('[data-test="shopping-cart-link"]').click();
  }

  /** Abre el formulario y completa los tres campos requeridos con datos de prueba. */
  async completarFormulario() {
    await this.page.getByRole('button', { name: 'Checkout', exact: true }).click();
    await this.page.locator('[data-test="firstName"]').fill('Ana');
    await this.page.locator('[data-test="lastName"]').fill('Pruebas');
    await this.page.locator('[data-test="postalCode"]').fill('110111');
    await this.page.getByRole('button', { name: 'Continue', exact: true }).click();
  }

  /** Confirma el pedido desde la pantalla de resumen. */
  async finalizarCompra() {
    await this.page.getByRole('button', { name: 'Finish', exact: true }).click();
  }
}

