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

export default async function filmsRoutes(app) {
    app.post('/sessions/:id/films', {
        schema: {
            tags: ['films'],
            summary: 'Добавить фильм в сессию',
            params: {
                type: 'object',
                required: ['id'],
                properties: { id: { type: 'integer' } },
            },
            body: {
                type: 'object',
                required: ['title'],
                properties: {
                    title: { type: 'string' },
                    year: { type: 'integer' },
                },
            },
            response: { 201: sessionSchema },
        },
    }, async (request, reply) => {
        const session = app.store.addFilm(Number(request.params.id), request.body);
        return reply.code(201).send(session);
    });
}