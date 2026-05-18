(function () {
    const btn = document.getElementById('load-more-btn');
    if (!btn) return;

    const fallbackImages = JSON.parse(btn.dataset.fallbacks);
    const originalHTML = btn.innerHTML;

    btn.addEventListener('click', async function () {
        if (btn.disabled) return;

        const nextPage = parseInt(btn.dataset.nextPage, 10);
        btn.disabled = true;
        btn.textContent = 'Cargando...';

        try {
            const response = await fetch(`/recetas/more?page=${nextPage}`);
            if (!response.ok) throw new Error('Network error');
            const result = await response.json();

            const grid = document.querySelector('.grid');
            result.items.forEach(function (item) {
                const imgSrc = item.portada || fallbackImages[Math.floor(Math.random() * fallbackImages.length)];

                const cell = document.createElement('a');
                cell.className = 'cell';
                cell.id = 'receta_id_' + item.id;
                cell.href = '/receta/' + item.id;

                const imgBox = document.createElement('div');
                imgBox.className = 'img-box';
                const img = document.createElement('img');
                img.src = imgSrc;
                img.alt = item.nombre_receta;
                img.width = 600;
                img.height = 400;
                img.loading = 'lazy';
                img.decoding = 'async';
                imgBox.appendChild(img);

                const titleBox = document.createElement('div');
                titleBox.className = 'title-box';
                const h2 = document.createElement('h2');
                h2.textContent = item.nombre_receta;
                titleBox.appendChild(h2);

                cell.appendChild(imgBox);
                cell.appendChild(titleBox);
                grid.appendChild(cell);
            });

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
