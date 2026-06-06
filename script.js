document.addEventListener('DOMContentLoaded', () => {

    /* =========================================================
       КОМПОНЕНТ 1: БЕСКОНЕЧНАЯ КАРУСЕЛЬ КАДРОВ
       Логика: дублируем изображения, сдвигаем track влево.
       Когда смещение = ширина оригиналов — мгновенный сброс в 0.
       ========================================================= */
    const track = document.querySelector('.kadr-track');
    if (track) {
        const images = Array.from(track.querySelectorAll('img'));
        // Дублируем для бесшовного цикла
        images.forEach(img => track.appendChild(img.cloneNode(true)));

        const slideWidth = 300 + 20; // ширина + gap
        const totalWidth = slideWidth * images.length;
        let position = 0;
        const speed = 1.2;

        function animate() {
            position -= speed;
            if (Math.abs(position) >= totalWidth) position = 0;
            track.style.transform = `translateX(${position}px)`;
            requestAnimationFrame(animate);
        }
        animate();
    }

    /* =========================================================
       КОМПОНЕНТ 2: МОДАЛЬНЫЕ ОКНА (досье актёров)
       Логика: по клику на карточку читаем data-* атрибуты,
       создаём DOM-элементы, добавляем overlay с анимацией.
       Закрытие: крестик / клик вне / Escape.
       ========================================================= */
    document.querySelectorAll('.actor-card').forEach(card => {
        card.addEventListener('click', function () {
            const data = {
                name: this.dataset.name,
                role: this.dataset.role,
                show: this.dataset.show,
                rating: this.dataset.rating,
                bio: this.dataset.bio
            };

            const overlay = document.createElement('div');
            overlay.className = 'modal-overlay';

            const modal = document.createElement('div');
            modal.className = 'modal-content';
            modal.innerHTML = `
                <button class="modal-close" aria-label="Закрыть">✕</button>
                <h2 class="modal-title">${data.name}</h2>
                <p class="modal-role">${data.role} | ${data.show}</p>
                <span class="modal-rating">⭐ Рейтинг: ${data.rating}</span>
                <p class="modal-bio">${data.bio}</p>
            `;

            overlay.appendChild(modal);
            document.body.appendChild(overlay);
            requestAnimationFrame(() => overlay.classList.add('active'));

            const close = () => {
                overlay.classList.remove('active');
                setTimeout(() => overlay.remove(), 300);
            };

            modal.querySelector('.modal-close').addEventListener('click', close);
            overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
            document.addEventListener('keydown', function esc(e) {
                if (e.key === 'Escape') { close(); document.removeEventListener('keydown', esc); }
            });
        });
    });

    /* =========================================================
       КОМПОНЕНТ 3: ТАБЫ
       Логика: по клику на tab-btn снимаем active со всех,
       ставим на текущий. Скрываем все tab-panels, показываем нужную.
       ========================================================= */
    document.querySelectorAll('.tabs-nav').forEach(nav => {
        const buttons = nav.querySelectorAll('.tab-btn');
        const section = nav.closest('.tabs');
        const panels = section.querySelectorAll('.tab-panel');

        buttons.forEach(btn => {
            btn.addEventListener('click', () => {
                const target = btn.dataset.tab;

                buttons.forEach(b => {
                    b.classList.remove('active');
                    b.setAttribute('aria-selected', 'false');
                });
                btn.classList.add('active');
                btn.setAttribute('aria-selected', 'true');

                panels.forEach(p => p.classList.remove('active'));
                const targetPanel = section.querySelector(`#tab-${target}`);
                if (targetPanel) targetPanel.classList.add('active');
            });
        });
    });

    /* =========================================================
       КОМПОНЕНТ 4: СЛАЙДЕР ЦИТАТ
       Логика: массив слайдов, индекс текущего.
       Стрелки меняют индекс, обновляем класс active.
       Также генерируем точки-индикаторы.
       ========================================================= */
    const slider = document.querySelector('.quotes-slider');
    if (slider) {
        const slides = slider.querySelectorAll('.quote-slide');
        const prev = slider.querySelector('.quotes-prev');
        const next = slider.querySelector('.quotes-next');
        const dotsContainer = document.querySelector('.quotes-dots');
        let current = 0;

        // Создаём точки
        slides.forEach((_, i) => {
            const dot = document.createElement('button');
            dot.className = 'quote-dot' + (i === 0 ? ' active' : '');
            dot.setAttribute('aria-label', `Цитата ${i + 1}`);
            dot.addEventListener('click', () => goTo(i));
            dotsContainer.appendChild(dot);
        });
        const dots = dotsContainer.querySelectorAll('.quote-dot');

        function goTo(index) {
            slides[current].classList.remove('active');
            dots[current].classList.remove('active');
            current = (index + slides.length) % slides.length;
            slides[current].classList.add('active');
            dots[current].classList.add('active');
        }

        prev.addEventListener('click', () => goTo(current - 1));
        next.addEventListener('click', () => goTo(current + 1));

        // Автопрокрутка каждые 6 секунд
        let auto = setInterval(() => goTo(current + 1), 6000);
        slider.addEventListener('mouseenter', () => clearInterval(auto));
        slider.addEventListener('mouseleave', () => auto = setInterval(() => goTo(current + 1), 6000));
    }

    /* =========================================================
       КОМПОНЕНТ 5: ФОРМА ПОДПИСКИ С ВАЛИДАЦИЕЙ
       Логика: проверяем email регулярным выражением.
       Если ошибка — класс error + сообщение.
       Если ок — класс success + сообщение.
       ========================================================= */
    const form = document.getElementById('newsletter-form');
    if (form) {
        const input = form.querySelector('input');
        const msg = document.getElementById('form-message');
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        form.addEventListener('submit', e => {
            e.preventDefault();
            const value = input.value.trim();

            if (!value) {
                showState('error', 'Введите email');
            } else if (!emailRegex.test(value)) {
                showState('error', 'Некорректный формат email');
            } else {
                showState('success', `✓ Спасибо! ${value} подписан на рассылку.`);
                input.value = '';
            }
        });

        function showState(type, text) {
            input.classList.remove('error', 'success');
            msg.classList.remove('error', 'success');
            input.classList.add(type);
            msg.classList.add(type);
            msg.textContent = text;
        }
    }

    /* =========================================================
       КОМПОНЕНТ 6: КНОПКА "НАВЕРХ"
       Логика: слушаем scroll. Если scrollY > 400 — показываем.
       По клику — плавный scroll наверх.
       ========================================================= */
    const scrollBtn = document.getElementById('scrollTop');
    if (scrollBtn) {
        window.addEventListener('scroll', () => {
            scrollBtn.classList.toggle('visible', window.scrollY > 400);
        });
        scrollBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    /* =========================================================
       КОМПОНЕНТ 7: АККОРДЕОН (на внутренних страницах)
       Логика: по клику на header — toggle класса active,
       меняем max-height для плавной анимации.
       ========================================================= */
    document.querySelectorAll('.accordion-header').forEach(header => {
        header.addEventListener('click', () => {
            const item = header.parentElement;
            const content = item.querySelector('.accordion-content');
            const isActive = item.classList.contains('active');

            // Закрываем все остальные
            item.parentElement.querySelectorAll('.accordion-item').forEach(el => {
                el.classList.remove('active');
                el.querySelector('.accordion-content').style.maxHeight = null;
            });

            if (!isActive) {
                item.classList.add('active');
                content.style.maxHeight = content.scrollHeight + 'px';
            }
        });
    });
});