
let allChallenges = [];

// Vänta tills hela HTML-sidan har laddats in helt, starta sedan funktionen som heter init. 
document.addEventListener('DOMContentLoaded', () => {
    init();
});

// D2: Visar en laddningsindikator medan challenges hämtas.
function showLoadingIndicator() {
    const container =
        document.getElementById('top-challenges-container') ||
        document.getElementById('all-challenges-container');

    if (!container) return;

    const loading = document.createElement('div');
    loading.classList.add('challenge-loading');
    loading.setAttribute('role', 'status');

    loading.innerHTML = `
        <div class="challenge-spinner" aria-hidden="true"></div>
        <p>Loading challenges...</p>
    `;

    container.appendChild(loading);
    return loading;
}


// Hämtar alla escape rooms från API:et.
async function init() {
    const loadingIndicator = showLoadingIndicator();
    try {
        // Skickar en förfrågan till API:et.
        const response = await fetch('https://lernia-sjj-assignments.vercel.app/api/challenges');

        // D1: Kontrollerar om API-anropet lyckades.
        if (!response.ok) {
            throw new Error(`HTTP-fel: ${response.status}`);
        }

        // Gör om svaret till JSON.
        const data = await response.json();

        // Lista med alla rum.
        const challenges = data.challenges;
        allChallenges = challenges;

        // Visar de tre bästa korten på startsidan.
        if (document.getElementById('top-challenges-container')) {
            const topthree = [...challenges]
                .sort((a, b) => b.rating - a.rating)
                .slice(0, 3);

            renderchallenges(topthree, 'top-challenges-container');
        }

        // Visar alla rum på challenges-sidan.
        if (document.getElementById('all-challenges-container')) {
            renderchallenges(challenges, 'all-challenges-container');
        }

    } catch (error) {
        console.error('Kunde inte hämta data från API:', error);

        // D1: Visar ett tydligt felmeddelande för användaren.
        const container =
            document.getElementById('top-challenges-container') ||
            document.getElementById('all-challenges-container');

        if (container) {
            const errorMessage = document.createElement('p');

            errorMessage.classList.add('challenge-error');
            errorMessage.setAttribute('role', 'alert');

            errorMessage.textContent =
                'Unable to load challenges. Please try again later.';

            container.innerHTML = '';
            container.appendChild(errorMessage);
        }
    }
    finally {
    // D2: Tar bort laddningsindikatorn oavsett resultat.
    if (loadingIndicator) {
        loadingIndicator.remove();
    }
}
}

// Funktion som bygger upp challenge-korten automatiskt.
function renderchallenges(list, containerId) {
    const container = document.getElementById(containerId);

    // Avslutar funktionen om containern inte finns.
    if (!container) return;

    // Rensar bort gammalt innehåll.
    container.innerHTML = '';

    // Skapar ett kort för varje challenge.
    list.forEach(challenge => {
        const article = document.createElement('article');

        article.classList.add('challenge-card');

        const typeText = challenge.type === 'onsite'
            ? 'on-site'
            : 'online';

        // Skapar stjärnor baserat på rummets betyg.
        let starsHtml = '';

        for (let i = 1; i <= 5; i++) {
            if (i <= Math.round(challenge.rating)) {
                starsHtml += `<img src="Images/Star-1.png" alt="Star ${i}" class="star-img">`;
            } else {
                starsHtml += `<img src="Images/Star-1.png" alt="Star ${i}" class="star-img" style="opacity: 0.3;">`;
            }
        }

        // Bygger upp kortets HTML-struktur.
        article.innerHTML = `
            <img src="${challenge.image}" alt="${challenge.title}" class="challenge-img">
            <div class="challenge-info">
                <h3 class="challenge-title">${challenge.title} (${typeText})</h3>

                <div class="challenge-rating">
                    <div class="stars">
                        ${starsHtml}
                    </div>

                    <span class="participants">
                        ${challenge.minParticipants}-${challenge.maxParticipants} participants
                    </span>
                </div>

                <p class="challenge-text">
                    ${challenge.description}
                </p>

                <a href="#" class="btn btn-card-red"
                    data-id="${challenge.id}"
                    data-min-participants="${challenge.minParticipants}"
                    data-max-participants="${challenge.maxParticipants}">
                    Book this room
                </a>
            </div>
        `;

        // Lägger till kortet på sidan.
        container.appendChild(article);
    });
}
