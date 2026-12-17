import { expect, test } from '@playwright/test';
import { SauceDemo } from '../pages/sauce-demo';

const productos = [
  { id: 'sauce-labs-backpack', nombre: 'Sauce Labs Backpack' },
  { id: 'sauce-labs-bike-light', nombre: 'Sauce Labs Bike Light' },
];

test('E2E-01 · Compra de dos productos en SauceDemo', async ({ page }, testInfo) => {
  const tienda = new SauceDemo(page);

  // test.step agrupa acciones y verificaciones en el reporte para ubicar el punto de fallo.
  await test.step('Autenticarse y llegar al inventario', async () => {
    await tienda.iniciarSesion();
    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(page.locator('[data-test="title"]')).toHaveText('Products');
  });

  await test.step('Agregar dos productos y verificar el contador', async () => {
    for (const producto of productos) {
      await tienda.agregarProducto(producto.id);
    }
    await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveText('2');
  });

  await test.step('Verificar ambos productos y sus cantidades en el carrito', async () => {
    await tienda.abrirCarrito();
    await expect(page).toHaveURL(/\/cart\.html$/);
    const filas = page.locator('[data-test="inventory-item"]');
    await expect(filas).toHaveCount(2);
    for (const producto of productos) {
      const fila = filas.filter({ has: page.getByText(producto.nombre, { exact: true }) });
      await expect(fila.locator('[data-test="item-quantity"]')).toHaveText('1');
    }
  });

  await test.step('Completar el formulario y verificar el resumen', async () => {
    await tienda.completarFormulario();
    await expect(page).toHaveURL(/\/checkout-step-two\.html$/);
    await expect(page.locator('[data-test="title"]')).toHaveText('Checkout: Overview');
    const nombres = page.locator('[data-test="inventory-item-name"]');
    await expect(nombres).toHaveCount(2);
    for (const producto of productos) {
      await expect(nombres.filter({ hasText: producto.nombre })).toHaveText(producto.nombre);
    }
  });

  await test.step('Finalizar la compra y adjuntar la confirmación', async () => {
    await tienda.finalizarCompra();
    await expect(page).toHaveURL(/\/checkout-complete\.html$/);
    // La expresión regular admite variantes de mayúsculas y el signo de exclamación final.
    await expect(page.locator('[data-test="complete-header"]')).toHaveText(/^thank you for your order!?$/i);
    await testInfo.attach('Confirmación de compra', {
      body: await page.screenshot(),
      contentType: 'image/png',
    });
  });
});

