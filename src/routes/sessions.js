
const sessionSchema = {
    type: 'object',
    properties: {
        id: { type: 'integer' },
        title: { type: 'string' },
        status: { type: 'string', enum: ['open', 'closed'] },
        createdAt: { type: 'string' },
        closedAt: { type: ['string', 'null'] },
        winnerId: { type: ['integer', 'null'] },
        films: {
            type: 'array',
            items: {
                type: 'object',
                properties: {
                    id: { type: 'integer' },
                    title: { type: 'string' },
                    year: { type: ['integer', 'null'] },
                    averageRating: { type: 'number' },
                    ratingCount: { type: 'integer' },
                },
            },
        },
    },
};

export default async function sessionsRoutes(app) {
    app.get('/sessions', {
        schema: {
            tags: ['sessions'],
            summary: 'Список сессий',
            response: { 200: { type: 'array', items: sessionSchema } },
        },
    }, async () => app.store.listSessions());

    app.post('/sessions', {
        schema: {
            tags: ['sessions'],
            summary: 'Создать сессию',
            body: {
                type: 'object',
                required: ['title'],
                properties: { title: { type: 'string' } },
            },
            response: { 201: sessionSchema },
        },
    }, async (request, reply) => {
        const session = app.store.createSession(request.body);
        return reply.code(201).send(session);
    });

    app.get('/sessions/:id', {
        schema: {
            tags: ['sessions'],
            summary: 'Состояние сессии',
            params: {
                type: 'object',
                required: ['id'],
                properties: { id: { type: 'integer' } },
            },
            response: { 200: sessionSchema },
        },
    }, async (request) => {
        return app.store.getSession(Number(request.params.id));
    });

    app.post('/sessions/:id/close', {
        schema: {
            tags: ['sessions'],
            summary: 'Закрыть сессию и определить победителя',
            params: {
                type: 'object',
                required: ['id'],
                properties: { id: { type: 'integer' } },
            },
            response: { 200: sessionSchema },
        },
    }, async (request) => {
        return app.store.closeSession(Number(request.params.id));
    });

    app.get('/sessions/:id/results', {
        schema: {
            tags: ['sessions'],
            summary: 'Результаты закрытой сессии',
            params: {
                type: 'object',
                required: ['id'],
                properties: { id: { type: 'integer' } },
            },
            response: {
                200: {
                    type: 'object',
                    properties: {
                        sessionId: { type: 'integer' },
                        winnerId: { type: ['integer', 'null'] },
                        winnerTitle: { type: ['string', 'null'] },
                        films: sessionSchema.properties.films,
                    },
                },
            },
        },
    }, async (request) => {
        return app.store.getResults(Number(request.params.id));
    });
}