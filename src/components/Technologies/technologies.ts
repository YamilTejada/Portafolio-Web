const section = document.querySelector<HTMLElement>('.portfolio-technologies');

if (section) {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const control = section.querySelector<HTMLButtonElement>('[data-tech-motion]')!;
    const controlLabel = control.querySelector<HTMLElement>('[data-tech-motion-label]')!;
    const name = section.querySelector<HTMLElement>('[data-tech-name]')!;
    const description = section.querySelector<HTMLElement>('[data-tech-description-output]')!;
    const allTokens = [...section.querySelectorAll<HTMLElement>('.tech-token')];

    const rows = [...section.querySelectorAll<HTMLElement>('[data-tech-lane]')].map((lane) => {
        const viewport = lane.querySelector<HTMLElement>('[data-tech-viewport]')!;
        const strip = viewport.querySelector<HTMLElement>('.tech-strip')!;
        const buttons = [...strip.querySelectorAll<HTMLButtonElement>('button')];

        return {
            viewport,
            strip,
            buttons,
            direction: Number(lane.dataset.techLane),
            width: 0,
            windowWidth: 0,
            position: 0,
            lastScroll: 0,
            hovered: false,
            touch: undefined as number | undefined,
            pauseUntil: 0,
        };
    });

    let manualPause = false;
    let inView = false;
    let frame: number | undefined;
    let previousTime = 0;
    let selectedId: string | undefined;

    const canAnimate = () => inView && !manualPause && !motion.matches && !document.hidden;

    const advance = (time: number) => {
        frame = undefined;
        if (!canAnimate()) return;

        const elapsed = Math.min(time - previousTime, 34);
        previousTime = time;
        const focus = document.activeElement;

        for (const row of rows) {
            const { viewport, width, windowWidth, direction } = row;
            const keyboardFocus = focus instanceof HTMLElement && viewport.contains(focus) && focus.matches(':focus-visible');

            if (width <= windowWidth || keyboardFocus || row.hovered || row.touch !== undefined || time < row.pauseUntil) continue;

            // Keep subpixel timing while still picking up a user's native scroll.
            if (viewport.scrollLeft !== row.lastScroll) row.position = viewport.scrollLeft;
            const next = row.position - direction * elapsed * 0.046;
            row.position = ((next % width) + width) % width;
            viewport.scrollLeft = row.position;
            row.lastScroll = viewport.scrollLeft;
        }
        frame = requestAnimationFrame(advance);
    };

    const syncMotion = () => {
        if (canAnimate() && frame === undefined) {
            previousTime = performance.now();
            frame = requestAnimationFrame(advance);
        } else if (!canAnimate() && frame !== undefined) {
            cancelAnimationFrame(frame);
            frame = undefined;
        }
    };

    const select = (button: HTMLButtonElement) => {
        const id = button.dataset.techId;
        if (id === selectedId) return;

        selectedId = id;
        for (const token of allTokens) {
            const selected = token.dataset.techId === id;
            token.classList.toggle('is-selected', selected);
            if (token instanceof HTMLButtonElement) token.setAttribute('aria-pressed', String(selected));
        }
        name.textContent = button.textContent?.trim() ?? '';
        description.textContent = button.dataset.techDescription ?? '';
    };

    for (const row of rows) {
        const { buttons, viewport, strip } = row;
        const measure = () => {
            row.width = strip.getBoundingClientRect().width;
            row.windowWidth = viewport.clientWidth;
        };

        measure();
        if (typeof ResizeObserver !== 'undefined') {
            const observer = new ResizeObserver(measure);
            observer.observe(strip);
            observer.observe(viewport);
        } else {
            window.addEventListener('resize', measure);
        }

        buttons.forEach((button) => { button.disabled = false; });

        viewport.addEventListener('pointerenter', (event) => {
            if (event.pointerType === 'mouse' || event.pointerType === 'pen') row.hovered = true;
        });
        viewport.addEventListener('pointerleave', () => { row.hovered = false; });
        viewport.addEventListener('pointerdown', (event) => {
            if (event.pointerType === 'touch' && event.isPrimary) row.touch = event.pointerId;
        });
        const release = (event: PointerEvent) => {
            if (row.touch !== event.pointerId) return;
            row.touch = undefined;
            row.pauseUntil = performance.now() + 1400;
        };
        viewport.addEventListener('pointerup', release);
        viewport.addEventListener('pointercancel', release);
        viewport.addEventListener('lostpointercapture', release);
        viewport.addEventListener('wheel', (event) => {
            if (Math.abs(event.deltaX) > Math.abs(event.deltaY) || event.shiftKey) {
                row.pauseUntil = performance.now() + 800;
            }
        }, { passive: true });

        const setTabStop = (button: HTMLButtonElement) => {
            buttons.forEach((item) => { item.tabIndex = item === button ? 0 : -1; });
        };
        const bringIntoView = (button: HTMLButtonElement) => {
            const view = viewport.getBoundingClientRect();
            const token = button.getBoundingClientRect();
            if (token.left < view.left + 18) viewport.scrollLeft += token.left - view.left - 18;
            else if (token.right > view.right - 18) viewport.scrollLeft += token.right - view.right + 18;
        };

        viewport.addEventListener('focusin', (event) => {
            if (!(event.target instanceof HTMLButtonElement) || !buttons.includes(event.target)) return;
            setTabStop(event.target);
            if (event.target.matches(':focus-visible')) bringIntoView(event.target);
        });

        viewport.addEventListener('click', (event) => {
            if (!(event.target instanceof Element)) return;
            const token = event.target.closest<HTMLElement>('.tech-token');
            if (!token) return;
            const button = buttons[Number(token.dataset.techPosition)];
            if (button) select(button);
        });

        viewport.addEventListener('keydown', (event) => {
            if (!(event.target instanceof HTMLButtonElement) || !buttons.includes(event.target)) return;

            const index = buttons.indexOf(event.target);
            const positions: Record<string, number> = {
                ArrowLeft: Math.max(0, index - 1),
                ArrowRight: Math.min(buttons.length - 1, index + 1),
                Home: 0,
                End: buttons.length - 1,
            };
            const next = positions[event.key];
            if (next === undefined) return;

            event.preventDefault();
            buttons[next].focus({ preventScroll: true });
        });
    }

    control.addEventListener('click', () => {
        manualPause = !manualPause;
        control.classList.toggle('is-paused', manualPause);
        controlLabel.textContent = manualPause ? 'Reanudar carruseles' : 'Pausar carruseles';
        syncMotion();
    });

    const applyPreference = () => {
        section.classList.toggle('tech-animated', !motion.matches);
        control.hidden = motion.matches;
        if (motion.matches) {
            for (const { viewport, width } of rows) {
                if (width) viewport.scrollLeft %= width;
            }
        }
        syncMotion();
    };

    section.querySelector<HTMLElement>('[data-tech-notes]')!.hidden = false;
    motion.addEventListener('change', applyPreference);
    document.addEventListener('visibilitychange', syncMotion);
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(([entry]) => {
            inView = entry.isIntersecting;
            syncMotion();
        });
        observer.observe(section);
    } else {
        inView = true;
    }

    applyPreference();
}
