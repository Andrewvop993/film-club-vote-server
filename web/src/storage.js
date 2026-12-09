const SERVER_KEY = 'film-club-server-url';
const VOTER_KEY = 'film-club-voter-id';

export function getServerUrl() {
    return localStorage.getItem(SERVER_KEY) || '';
}

export function setServerUrl(url) {
    localStorage.setItem(SERVER_KEY, url.trim());
}

export function getVoterId() {
    let id = localStorage.getItem(VOTER_KEY);
    if (!id) {
        // Генерируем простой UUID, если его еще нет
        id = crypto.randomUUID();
        localStorage.setItem(VOTER_KEY, id);
    }
    return id;
}