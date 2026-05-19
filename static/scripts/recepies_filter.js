// Live filter for the recipes grid.
// On each keystroke (debounced), fetches page 1 of /recetas/more with q=<word>,
// replaces the grid HTML, and resets the "Mostrar más" button so pagination
// continues over the filtered set.
(function () {
    const input = document.getElementById('search-input');
    const grid = document.getElementById('recetas-grid');
    const btn = document.getElementById('load-more-btn');
    const emptyState = document.getElementById('empty-state');
    if (!input || !grid || !btn) return;

    const loadMoreOriginalHTML = btn.innerHTML;
    let currentRequestId = 0;

    function debounce(fn, wait) {
        let t;
        return function (...args) {
            clearTimeout(t);
            t = setTimeout(() => fn.apply(this, args), wait);
        };
    }

    function setEmpty(visible, query) {
        if (!emptyState) return;
        if (visible) {
            emptyState.textContent = query
                ? `No se encontró ninguna receta para "${query}".`
                : 'No hay recetas.';
            emptyState.classList.remove('hidden');
        } else {
            emptyState.classList.add('hidden');
        }
    }

    function resetLoadMoreButton(hasMore) {
        btn.dataset.nextPage = '2';
        btn.dataset.search = input.value.trim();
        if (hasMore) {
            btn.classList.add('action-button');
            btn.classList.remove('outline-button-neutral');
            btn.innerHTML = loadMoreOriginalHTML;
            btn.disabled = false;
        } else {
            btn.classList.remove('action-button');
            btn.classList.add('outline-button-neutral');
            btn.textContent = 'No hay más';
            btn.disabled = true;
        }
    }

    async function runSearch() {
        const q = input.value.trim();
        const requestId = ++currentRequestId;

        try {
            const url = `/recetas/more?page=1&q=${encodeURIComponent(q)}`;
            const response = await fetch(url, { headers: { 'Accept': 'application/json' } });
            if (!response.ok) throw new Error('Network error');
            const result = await response.json();

            // Drop stale responses if the user has typed again.
            if (requestId !== currentRequestId) return;

            grid.innerHTML = result.html || '';
            setEmpty(result.count === 0, q);
            resetLoadMoreButton(Boolean(result.has_more));
        } catch (err) {
            if (requestId !== currentRequestId) return;
            console.error(err);
            setEmpty(true, q);
        }
    }

    input.addEventListener('input', debounce(runSearch, 300));
})();
