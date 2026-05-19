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
