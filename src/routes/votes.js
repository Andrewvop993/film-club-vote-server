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

export default async function votesRoutes(app) {
    app.post('/sessions/:id/films/:filmId/rate', {
        schema: {
            tags: ['votes'],
            summary: 'Поставить анонимную оценку фильму (1–10)',
            params: {
                type: 'object',
                required: ['id', 'filmId'],
                properties: {
                    id: { type: 'integer' },
                    filmId: { type: 'integer' },
                },
            },
            body: {
                type: 'object',
                required: ['voterId', 'value'],
                properties: {
                    voterId: { type: 'string', minLength: 1 },
                    value: { type: 'integer', minimum: 1, maximum: 10 },
                },
            },
            response: { 200: sessionSchema },
        },
    }, async (request) => {
        return app.store.rateFilm(
            Number(request.params.id),
            Number(request.params.filmId),
            request.body,
        );
    });
}