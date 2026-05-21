// "Mostrar más" button: fetches the next page of recipes (respecting the current search query)
// and appends rendered HTML returned by the server.
(function () {
    const btn = document.getElementById('load-more-btn');
    if (!btn) return;

    const originalHTML = btn.innerHTML;

    btn.addEventListener('click', async function () {
        if (btn.disabled) return;

        const nextPage = parseInt(btn.dataset.nextPage, 10);
        const q = btn.dataset.search || '';
        btn.disabled = true;
        btn.textContent = 'Cargando...';

        try {
            const url = `/recetas/more?page=${nextPage}&q=${encodeURIComponent(q)}`;
            const response = await fetch(url, { headers: { 'Accept': 'application/json' } });
            if (!response.ok) throw new Error('Network error');
            const result = await response.json();

            const grid = document.getElementById('recetas-grid');
            grid.insertAdjacentHTML('beforeend', result.html);

            if (result.has_more) {
                btn.dataset.nextPage = nextPage + 1;
                btn.innerHTML = originalHTML;
                btn.disabled = false;
            } else {
                btn.classList.remove('action-button');
                btn.classList.add('outline-button-neutral');
                btn.textContent = 'No hay más';
                btn.disabled = true;
            }
        } catch (err) {
            console.error(err);
            btn.innerHTML = originalHTML;
            btn.disabled = false;
        }
    });
})();




const saveNavHistory = () => {
    const currentUrl = window.location.href;
    localStorage.setItem('bjNavHistory', JSON.stringify(currentUrl));
    return true; // allow the link to navigate
}


// On navigation to /recetas#receta_id_X, the target card may live on a later
// (not-yet-loaded) page. Keep fetching pages until the card appears, then scroll to it.
(function () {
    const hash = window.location.hash;
    if (!hash || !hash.startsWith('#receta_id_')) return;

    const targetId = hash.slice(1); // drop the "#"
    const btn = document.getElementById('load-more-btn');
    const grid = document.getElementById('recetas-grid');
    if (!btn) return;
    if (!grid) return;

    const scrollToCard = () => {
        const card = document.getElementById(targetId);
        if (!card) return false;
        card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        card.classList.add('card-highlight'); // optional: style this in CSS
        return true;
    };

    // Already on the first page? Done.
    if (scrollToCard()) return;

    // Otherwise fetch subsequent pages until the card shows up or there are none left.
    (async function loadUntilFound() {
        if (!btn || btn.dataset.exhausted === 'true') return;

        let nextPage = parseInt(btn.dataset.nextPage, 10);
        const q = btn.dataset.search || '';
        const MAX_PAGES = 50; // safety stop

        for (let i = 0; i < MAX_PAGES; i++) {
            try {
                const url = `/recetas/more?page=${nextPage}&q=${encodeURIComponent(q)}`;
                const response = await fetch(url, { headers: { 'Accept': 'application/json' } });
                if (!response.ok) break;
                const result = await response.json();

                grid.insertAdjacentHTML('beforeend', result.html);

                if (result.has_more) {
                    nextPage += 1;
                    btn.dataset.nextPage = nextPage;
                } else {
                    btn.dataset.exhausted = 'true';
                    btn.classList.remove('action-button');
                    btn.classList.add('outline-button-neutral');
                    btn.textContent = 'No hay más';
                    btn.disabled = true;
                }

                if (scrollToCard()) return;
                if (!result.has_more) return;
            } catch (err) {
                console.error(err);
                return;
            }
        }
    })();
})();