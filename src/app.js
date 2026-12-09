import Fastify from 'fastify';
import cors from '@fastify/cors';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import { createStore, NotFoundError, ValidationError, ConflictError } from './store.js';
import sessionsRoutes from './routes/sessions.js';
import filmsRoutes from './routes/films.js';
import votesRoutes from './routes/votes.js';

export function buildApp({ store = createStore() } = {}) {
    const app = Fastify({ logger: false });

    app.register(cors, { origin: true });

    app.register(swagger, {
        openapi: {
            info: {
                title: 'Film Club Vote API',
                description: 'Анонимное рейтинговое голосование за фильмы в киноклубе',
                version: '1.0.0',
            },
            servers: [{ url: 'http://localhost:8005' }],
        },
    });

    app.register(swaggerUi, { routePrefix: '/docs' });

    app.decorate('store', store);

    app.setErrorHandler((error, _request, reply) => {
        if (error instanceof ValidationError) {
            return reply.code(400).send({ error: error.message });
        }
        if (error instanceof NotFoundError) {
            return reply.code(404).send({ error: error.message });
        }
        if (error instanceof ConflictError) {
            return reply.code(409).send({ error: error.message });
        }
        if (error.validation) {
            return reply.code(400).send({
                error: 'Ошибка валидации',
                details: error.validation.map((v) => v.message),
            });
        }

        // ВРЕМЕННАЯ СТРОКА ДЛЯ ОТЛАДКИ:
        console.error('ПОЙМАНА ОШИБКА 500:', error);

        return reply.code(500).send({ error: 'Внутренняя ошибка сервера' });
    });

    app.register(sessionsRoutes);
    app.register(filmsRoutes);
    app.register(votesRoutes);
    app.register(cors, { origin: true });

    return app;
}