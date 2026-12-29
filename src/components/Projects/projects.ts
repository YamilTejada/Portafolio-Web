import { gsap } from 'gsap';

const gallery = document.querySelector<HTMLElement>('.portfolio-projects');

if (gallery) {
    const stage = gallery.querySelector<HTMLElement>('.projects-stage');
    const status = gallery.querySelector<HTMLElement>('[data-project-status]');
    const counter = gallery.querySelector<HTMLElement>('[data-project-count]');
    const buttons = [...gallery.querySelectorAll<HTMLButtonElement>('[data-project-index]')];
    const slides = [...gallery.querySelectorAll<HTMLElement>('[data-project-slide]')].map((slide) => ({
        slide,
        title: slide.querySelector<HTMLElement>('.projects-name')!,
        details: slide.querySelector<HTMLElement>('.projects-details')!,
        image: slide.querySelector<HTMLElement>('.projects-shot')!,
    }));

    if (stage && status && counter && slides.length > 1) {
        const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
        let current = 0;
        let transition: gsap.core.Timeline | undefined;

        const finish = () => {
            transition?.progress(1).kill();
            transition = undefined;
        };

        const activate = (index: number) => {
            slides.forEach(({ slide }, i) => {
                slide.classList.toggle('is-current', i === index);
                slide.inert = i !== index;
            });
            buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
            counter.textContent = String(index + 1).padStart(2, '0');
        };

        const select = (index: number, direction: number) => {
            if (index === current) return;
            finish();

            const outgoing = slides[current];
            const incoming = slides[index];
            if (outgoing.slide.contains(document.activeElement)) {
                buttons[index]?.focus({ preventScroll: true });
            }
            current = index;
            activate(current);
            status.textContent = (index + 1) + ' de ' + slides.length + ': ' + buttons[index].dataset.projectName;

            if (motion.matches) return;

            outgoing.slide.classList.add('is-leaving');
            transition = gsap.timeline({
                onComplete: () => { outgoing.slide.classList.remove('is-leaving'); },
            });

            // The previous capture stays in place under the incoming image.
            // Its information and links are already hidden by the slide state.
            transition
                .fromTo(incoming.title,
                    { x: direction * 12, opacity: 0 },
                    { x: 0, opacity: 1, duration: 0.24, ease: 'power3.out' }, 0)
                .fromTo(incoming.details,
                    { y: 8, opacity: 0 },
                    { y: 0, opacity: 1, duration: 0.3, ease: 'power3.out' }, 0.12)
                .fromTo(incoming.image,
                    { opacity: 0 },
                    { opacity: 1, duration: 0.34, ease: 'sine.inOut' }, 0.18)
                .set([incoming.title, incoming.details, incoming.image], {
                    clearProps: 'opacity,transform',
                });
        };

        const step = (direction: number) => {
            select((current + direction + slides.length) % slides.length, direction);
        };

        for (const button of gallery.querySelectorAll<HTMLButtonElement>('[data-project-step]')) {
            button.addEventListener('click', () => step(Number(button.dataset.projectStep)));
        }
        buttons.forEach((button, index) => {
            button.addEventListener('click', () => select(index, index > current ? 1 : -1));
        });

        gallery.addEventListener('keydown', (event) => {
            if (event.altKey || event.ctrlKey || event.metaKey || !(event.target instanceof HTMLButtonElement)) return;
            if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;

            event.preventDefault();
            step(event.key === 'ArrowRight' ? 1 : -1);
            if (buttons.includes(event.target)) buttons[current].focus();
        });

        let swipe: { pointer: number; x: number; y: number } | undefined;

        stage.addEventListener('pointerdown', (event) => {
            if (event.pointerType !== 'touch' || !event.isPrimary || !(event.target instanceof Element)) return;
            if (!event.target.closest('.projects-media')) return;
            swipe = { pointer: event.pointerId, x: event.clientX, y: event.clientY };
        });

        stage.addEventListener('pointerup', (event) => {
            if (swipe?.pointer !== event.pointerId) return;
            const x = event.clientX - swipe.x;
            const y = event.clientY - swipe.y;
            swipe = undefined;
            if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y) * 1.35) step(x < 0 ? 1 : -1);
        });

        stage.addEventListener('pointercancel', () => { swipe = undefined; });
        motion.addEventListener('change', finish);

        activate(current);
        gallery.classList.add('projects-enhanced');
        gallery.querySelectorAll<HTMLElement>('[data-project-controls]').forEach((control) => {
            control.hidden = false;
        });
    }
}
