export function averageRating(film) {
    const values = Object.values(film.ratings ?? {});
    if (values.length === 0) return 0;
    const sum = values.reduce((acc, v) => acc + v, 0);
    return Math.round((sum / values.length) * 100) / 100;
}

export function ratingCount(film) {
    return Object.keys(film.ratings ?? {}).length;
}

export function pickWinner(films) {
    if (!films || films.length === 0) return null;
    return [...films].sort((a, b) => {
        const avgDiff = averageRating(b) - averageRating(a);
        if (avgDiff !== 0) return avgDiff;
        const countDiff = ratingCount(b) - ratingCount(a);
        if (countDiff !== 0) return countDiff;
        return a.id - b.id;
    })[0];
}

export function serializeFilm(film) {
    return {
        id: film.id,
        title: film.title,
        year: film.year,
        averageRating: averageRating(film),
        ratingCount: ratingCount(film),
    };
}

export function serializeSession(session) {
    return {
        id: session.id,
        title: session.title,
        status: session.status,
        createdAt: session.createdAt,
        closedAt: session.closedAt ?? null,
        winnerId: session.winnerId ?? null,
        films: session.films.map(serializeFilm),
    };
}