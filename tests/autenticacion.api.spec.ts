import { randomUUID } from 'node:crypto';
import { expect, test, type APIRequestContext, type TestInfo } from '@playwright/test';

type Credenciales = { username: string; password: string };

const passwordDePrueba = 'QaDemo_2026!';
const token = /^Auth_token:\s*\S+/;

/** Genera un usuario sintético distinto para cada prueba y cada reintento. */
function crearCredenciales(): Credenciales {
  return { username: `pwqa_${randomUUID().replace(/-/g, '')}`, password: passwordDePrueba };
}

/** Envía JSON real a DemoBlaze y adjunta la entrada y la salida antes de validar el resultado. */
async function enviar(
  request: APIRequestContext,
  testInfo: TestInfo,
  caso: string,
  ruta: '/signup' | '/login',
  credenciales: Credenciales,
) {
  // DemoBlaze envía la contraseña en Base64 desde su interfaz web.
  const data = {
    username: credenciales.username,
    password: Buffer.from(credenciales.password, 'utf8').toString('base64'),
  };
  const entrada = {
    metodo: 'POST',
    url: `https://api.demoblaze.com${ruta}`,
    cuerpo: { username: data.username, password: '[omitida, enviada en Base64]' },
  };
  await testInfo.attach(`${caso} - entrada`, {
    body: JSON.stringify(entrada, null, 2),
    contentType: 'application/json',
  });

  const respuesta = await request.post(ruta, { data, timeout: 15_000 });
  const texto = await respuesta.text();
  // El alta puede responder sin cuerpo. El login puede devolver un string JSON o texto.
  let cuerpo: unknown = texto;
  try {
    cuerpo = JSON.parse(texto);
  } catch {
    // Conservamos el texto original si la respuesta no viene en JSON.
  }
  await testInfo.attach(`${caso} - salida`, {
    body: JSON.stringify({
      estadoHTTP: respuesta.status(),
      contentType: respuesta.headers()['content-type'],
      cuerpo: typeof cuerpo === 'string' && token.test(cuerpo) ? 'Auth_token: [omitido]' : cuerpo,
    }, null, 2),
    contentType: 'application/json',
  });
  // HTTP 200 confirma el transporte. Cada prueba verifica el resultado funcional en el cuerpo.
  expect(respuesta.status(), `Estado HTTP de POST ${ruta}`).toBe(200);
  return cuerpo;
}

/** Registra el usuario y confirma el cuerpo vacío que devuelve el alta exitosa. */
async function registrar(request: APIRequestContext, info: TestInfo, caso: string, datos: Credenciales) {
  const cuerpo = await enviar(request, info, caso, '/signup', datos);
  expect(cuerpo === null || (typeof cuerpo === 'string' && cuerpo.trim() === ''),
    'El registro exitoso debe devolver un cuerpo vacío').toBe(true);
}

test('API-01 · Registrar un usuario nuevo', async ({ request }, info) => {
  await registrar(request, info, 'Registro nuevo', crearCredenciales());
});

test('API-02 · Rechazar un usuario duplicado', async ({ request }, info) => {
  const datos = crearCredenciales();
  await registrar(request, info, 'Preparación', datos);
  const cuerpo = await enviar(request, info, 'Registro duplicado', '/signup', datos);
  expect(cuerpo).toMatchObject({ errorMessage: 'This user already exist.' });
});

test('API-03 · Iniciar sesión con credenciales válidas', async ({ request }, info) => {
  const datos = crearCredenciales();
  await registrar(request, info, 'Preparación', datos);
  const cuerpo = await enviar(request, info, 'Login válido', '/login', datos);
  // La aserción recibe un booleano para evitar revelar el token si falla.
  expect(typeof cuerpo === 'string' && token.test(cuerpo), 'Se esperaba un token de sesión').toBe(true);
});

test('API-04 · Rechazar usuario existente con contraseña incorrecta', async ({ request }, info) => {
  const datos = crearCredenciales();
  await registrar(request, info, 'Preparación', datos);
  const cuerpo = await enviar(request, info, 'Contraseña incorrecta', '/login', {
    ...datos,
    password: 'QaDemo_incorrecta!',
  });
  expect(cuerpo).toMatchObject({ errorMessage: 'Wrong password.' });
});

test('API-05 · Rechazar usuario inexistente con credenciales incorrectas', async ({ request }, info) => {
  const cuerpo = await enviar(request, info, 'Usuario inexistente', '/login', {
    ...crearCredenciales(),
    password: 'QaDemo_incorrecta!',
  });
  expect(cuerpo).toMatchObject({ errorMessage: 'User does not exist.' });
});

