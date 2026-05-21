function statePopup(message, title="Error", icon="🐈‍⬛", duration=4000, colorElementsBorder="#cc3c3c", colorElementsBack="#ff4b4b"){

    clearTimeout(stateTimeout); 

    const overlay = document.getElementById("state-popup-overlay");
    const timerBar = document.getElementById("state-timer");

    document.getElementById("state-icon").innerText = icon;
    document.getElementById("state-title").innerText = title;
    document.getElementById("state-message").innerText = message;
    const btn = document.getElementById("state-btn")
    btn.style.background = colorElementsBack
    btn.style.boxShadow = `0 4px 0 ${colorElementsBorder}`

    

    overlay.classList.remove("hidden");

    timerBar.style.transition = "none";
    timerBar.style.width = "100%";

    setTimeout(()=>{
        timerBar.style.transition = `width ${duration}ms linear`;
        timerBar.style.width = "0%";
    },50);

    stateTimeout = setTimeout(()=>{
        stateClose();
    }, duration);
}

function stateClose(){
    document.getElementById("state-popup-overlay").classList.add("hidden");
    clearTimeout(stateTimeout);
}


// Rewrite the "< Volver" link's href from the page the user came from.
// Falls back to the server-rendered /recetas#receta_id_X href if no history is saved.
(function setVolverLink() {
    const link = document.getElementById('volver-link');
    if (!link) return;

    let saved = localStorage.getItem('bjNavHistory');
    if (!saved) return; // keep the server-rendered fallback href

    try { saved = JSON.parse(saved); } catch (e) { /* keep fallback */ return; }
    if (typeof saved !== 'string' || !saved) return;

    // Preserve the #receta_id_X hash so the listing scrolls to this card.
    const hash = window.location.hash || ('#' + (link.getAttribute('href').split('#')[1] || ''));
    link.href = saved.split('#')[0] + (hash || '');
})();


document.addEventListener("DOMContentLoaded", () => {

    //==============================================
    // function to calculate ingredientes 1/2 -1 -2
    //==================================================
    const buttons_ingredients_size = document.querySelectorAll(".btns__box button");
    const ingredients = document.querySelectorAll(".ingredientes__list li");

    const formatFraction = (value) => {
        const fractionMap = {
            0.125: '1/8',
            0.25: '1/4',
            0.3333333333: '1/3',
            0.5: '1/2',
            0.6666666667: '2/3',
            0.75: '3/4',
            1: '1'
        };

        const absValue = Math.abs(value);
        const whole = Math.floor(absValue);
        const remainder = parseFloat((absValue - whole).toFixed(10));

        const match = Object.keys(fractionMap).find(key => Math.abs(remainder - parseFloat(key)) < 0.00001);
        const fraction = match ? fractionMap[match] : null;

        if (fraction) {
            if (whole === 0) {
                return (value < 0 ? '-' : '') + fraction;
            }
            return `${value < 0 ? '-' : ''}${whole} y ${fraction}`;
        }

        return Number(value.toFixed(2)).toString().replace(/\.0$/, '');
    };

    buttons_ingredients_size.forEach(button => {        

        button.addEventListener("click", () => {  
            
            buttons_ingredients_size.forEach(btn=>btn.classList.remove("active"))
                
            // Add active to clicked one
            button.classList.add("active");
            const factor = parseFloat(button.dataset.factor);

            ingredients.forEach(item => {
                if (!item.dataset.base) {
                    return
                }
                if (isNaN(parseFloat(item.dataset.base))) {
                    
                    return;
                }
                const base = parseFloat(item.dataset.base);
                const medida = item.dataset.medida;
                const nombre = item.dataset.nombre;

                const newValue = base * factor;

                if(newValue != 0 ){
                    item.textContent = 
                        `${formatFraction(newValue)} ${medida} - ${nombre}`;
                }
                
            });
        });
        
    });

    //===========================================================================

    //=============================================================
    // function to keep screen active only for Chrome Android 
    //=============================================================
    const toggle_screen_active = document.getElementById("theme-toggle")
    let wakeLock = null;

    async function requestWakeLock() {
        try {
            wakeLock = await navigator.wakeLock.request("screen");
            console.log("Wake Lock is active 🔥");

            // If system releases it (battery low, tab hidden, etc.)
            wakeLock.addEventListener("release", () => {
                console.log("Wake Lock was released");
            });

        } catch (err) {
            console.error(`${err.name}, ${err.message}`);
        }
    }

    async function releaseWakeLock() {
        if (wakeLock !== null) {
            await wakeLock.release();
            wakeLock = null;
            console.log("Wake Lock released ❄️");
        }
    }

    toggle_screen_active.addEventListener("change", async () => {
        if (toggle_screen_active.checked) {
            await requestWakeLock();
        } else {
            await releaseWakeLock();
        }
    });

    
    //=============================================
    // resize video 
    //=================================================
    const wrapper = document.getElementById("video-resizer-wrapper");
    const handle = document.getElementById("resize-handle");
    let isResizing = false;

    if (wrapper && handle) {    

        handle.addEventListener("pointerdown", function (e) {
            isResizing = true;
            handle.setPointerCapture(e.pointerId);
        });

        document.addEventListener("pointermove", function (e) {
            if (!isResizing) return;

            const rect = wrapper.getBoundingClientRect();
            const parentWidth = wrapper.parentElement.getBoundingClientRect().width;
            const newWidth = Math.min(parentWidth, Math.max(250, e.clientX - rect.left));

            wrapper.style.width = newWidth + "px";
        });

        document.addEventListener("pointerup", function () {
            isResizing = false;
        });
    }
    //=================================================

    //=============================================
    // toggle favorite (optimistic UI, AJAX)
    //=================================================
    const favButtons = document.querySelectorAll('.save-receta-heart-toggle');
    if (favButtons.length) {
        const tokenEl = document.querySelector('meta[name="csrf-token"]');
        const csrfToken = tokenEl ? tokenEl.getAttribute('content') : '';

        const setSaved = (btn, saved) => {
            btn.dataset.saved = saved ? 'true' : 'false';
            btn.setAttribute('aria-pressed', saved ? 'true' : 'false');
            btn.title = saved ? 'Eliminar de favoritos' : 'Guardar receta';
        };

        favButtons.forEach(btn => {
            btn.addEventListener('click', async () => {
                if (btn.disabled) return;

                const id = btn.dataset.recetaId;
                const previousSaved = btn.dataset.saved === 'true';
                const optimisticSaved = !previousSaved;

                // optimistic toggle — flip every twin button for this receta
                const twins = document.querySelectorAll(
                    `.save-receta-heart-toggle[data-receta-id="${id}"]`
                );
                twins.forEach(b => { setSaved(b, optimisticSaved); b.disabled = true; });

                try {
                    const res = await fetch(`/api/favorites/${id}/toggle`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json', 'X-CSRFToken': csrfToken },
                        credentials: 'same-origin',
                    });

                    if (!res.ok) throw new Error('request_failed');
                    const json = await res.json();
                    const serverSaved = !!json.is_saved;
                    twins.forEach(b => setSaved(b, serverSaved));
                } catch (err) {
                    twins.forEach(b => setSaved(b, previousSaved));
                    if (typeof statePopup === 'function') {
                        statePopup(
                            'No se pudo guardar la receta. Intenta de nuevo.',
                            '¡Ups!', '🐈‍⬛', 2500, '#cc3c3c', '#ff4b4b'
                        );
                    }
                } finally {
                    twins.forEach(b => { b.disabled = false; });
                }
            });
        });
    }
    //=================================================

    //=============================================
    // step-box horizontal scroll controls
    //=================================================
    const stepBox = document.querySelector('.step-box-wrapper .step-box');
    const stepPrevBtn = document.querySelector('.step-scroll-btn--prev');
    const stepNextBtn = document.querySelector('.step-scroll-btn--next');

    if (stepBox && stepPrevBtn && stepNextBtn) {
        const getScrollAmount = () => {
            const firstStep = stepBox.querySelector('.player-by-step');
            const step = firstStep ? firstStep.offsetWidth : 30;
            const gap = parseFloat(getComputedStyle(stepBox).gap) || 0;
            return (step + gap) * 3;
        };

        const updateStepScrollBtns = () => {
            const max = stepBox.scrollWidth - stepBox.clientWidth;
            const atStart = stepBox.scrollLeft <= 1;
            const atEnd = stepBox.scrollLeft >= max - 1;
            const noOverflow = max <= 1;
            stepPrevBtn.disabled = atStart || noOverflow;
            stepNextBtn.disabled = atEnd || noOverflow;
            stepPrevBtn.style.visibility = noOverflow ? 'hidden' : 'visible';
            stepNextBtn.style.visibility = noOverflow ? 'hidden' : 'visible';
        };

        stepPrevBtn.addEventListener('click', () => {
            stepBox.scrollBy({ left: -getScrollAmount(), behavior: 'smooth' });
        });
        stepNextBtn.addEventListener('click', () => {
            stepBox.scrollBy({ left: getScrollAmount(), behavior: 'smooth' });
        });
        stepBox.addEventListener('scroll', updateStepScrollBtns, { passive: true });
        window.addEventListener('resize', updateStepScrollBtns);
        updateStepScrollBtns();
    }
    //=================================================


})
