
import { API_BASE_URL } from './api.js';

const leaderboardList = document.getElementById('leaderboardList');
const refreshButton = document.getElementById('refreshLeaderboard');
const leaderboardOverlay = document.getElementById('leaderboardOverlay');
const openLeaderboardButton = document.getElementById('showLeaderboardButton');
const closeLeaderboardButton = document.getElementById('closeLeaderboardButton');

export async function loadLeaderboard() {
    leaderboardList.textContent = 'Loading...';

    try {
        const response = await fetch(`${API_BASE_URL}/leaderboard`);
        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error('Could not load leaderboard');
        }

        const placementMessage = document.getElementById('scorePlacementMessage');
        if (placementMessage && /failed to fetch|could not load leaderboard|unable to load leaderboard/i.test(placementMessage.textContent)) {
            placementMessage.hidden = true;
            placementMessage.textContent = '';
        }

        leaderboardList.innerHTML = '';

        if (result.leaderboard.length === 0) {
            leaderboardList.textContent = 'No scores available yet.';
            return [];
        }

        const topScores = result.leaderboard.slice(0, 10);

        topScores.forEach((player, index) => {
            const row = document.createElement('div');
            row.className = 'leaderboard-row';

            const rank = document.createElement('strong');
            rank.textContent = `#${index + 1}`;

            const name = document.createElement('strong');
            name.textContent = player.player_name;

            const score = document.createElement('span');
            score.textContent = `${player.score} Points`;

            row.append(rank, name, score);
            leaderboardList.appendChild(row);
        });

        return topScores;

    } catch (error) {
        console.error('Leaderboard Error:', error);
        leaderboardList.textContent = 'Unable to load leaderboard.';
        return null;
    }
}

refreshButton?.addEventListener('click', loadLeaderboard);

openLeaderboardButton?.addEventListener('click', () => {
    leaderboardOverlay.hidden = false;
    loadLeaderboard();
});

closeLeaderboardButton?.addEventListener('click', () => {
    leaderboardOverlay.hidden = true;
});


