import { buildApp } from './app.js';

const PORT = Number(process.env.PORT ?? 8005);
const HOST = process.env.HOST ?? '0.0.0.0';

const app = buildApp();

try {
    await app.listen({ port: PORT, host: HOST });
    console.log(`Film Club Vote API слушает http://${HOST}:${PORT}`);
    console.log(`Документация: http://localhost:${PORT}/docs`);
} catch (err) {
    console.error(err);
    process.exit(1);
}