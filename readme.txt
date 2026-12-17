PRUEBA TÉCNICA DE QA CON PLAYWRIGHT Y TYPESCRIPT
SauceDemo (interfaz web) y DemoBlaze (API REST)

Repositorio de entrega
https://github.com/carmintroncoso-web/SauceDemo-DemoBlaze-Playwright

Alcance
- Ejercicio 1: compra de Sauce Labs Backpack y Sauce Labs Bike Light con el
  usuario estándar. Se comprueban el carrito, el resumen y la confirmación.
- Ejercicio 2: registro nuevo y duplicado, inicio de sesión válido,
  contraseña incorrecta y usuario inexistente.

Requisitos
Git, Node.js 22 y npm. Se necesita acceso al registro npm y a los sitios de
demostración. Chromium es necesario para la prueba de interfaz.

Ejecución desde GitHub
1. Clona el repositorio y entra en el proyecto:

   git clone https://github.com/carmintroncoso-web/SauceDemo-DemoBlaze-Playwright.git
   cd SauceDemo-DemoBlaze-Playwright

2. Verifica que estás en la carpeta que contiene package.json,
   playwright.config.ts, pages/ y tests/. Si descargaste un ZIP, abre esa
   carpeta directamente en VS Code y usa su terminal integrada.

3. Instala las dependencias y el navegador:

   npm ci
   npx playwright install chromium

   En Linux, si faltan bibliotecas del sistema, utiliza
   npx playwright install --with-deps chromium.

4. Ejecuta la suite completa con npm test. Se deben descubrir seis pruebas:
   una de interfaz y cinco de API. Para ejecutar solo un grupo, utiliza
   npm run test:e2e o npm run test:api. El grupo API puede ejecutarse sin
   instalar Chromium.

   Si PowerShell bloquea npm.ps1 o npx.ps1, usa npm.cmd y npx.cmd en
   esos mismos comandos.

Reporte de ejecución
- Ejecuta npm run report para abrir el reporte. El archivo principal es
  playwright-report/index.html. Conserva la carpeta completa al exportarlo.
- En E2E-01, revisa los pasos de la compra y la captura de la confirmación
  cuando el escenario pasa.
- En API-01 a API-05, revisa los adjuntos de entrada y salida: método,
  URL, estado HTTP y cuerpo. El reporte oculta la contraseña y el token.
- En GitHub Actions, abre «Pruebas Playwright», selecciona la ejecución
  del commit evaluado y descarga «reporte-playwright» desde Artifacts.

Archivos principales
- playwright.config.ts: configuración de los proyectos e2e y api.
- pages/sauce-demo.ts: métodos para interactuar con la tienda.
- tests/compra.e2e.spec.ts: escenario de compra.
- tests/autenticacion.api.spec.ts: casos de registro e inicio de sesión.
- .github/workflows/pruebas.yml: ejecución automatizada y reporte.
- conclusiones.txt: hallazgos y alcance de los resultados verificados.
