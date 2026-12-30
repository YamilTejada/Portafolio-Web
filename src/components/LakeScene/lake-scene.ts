import { isWater, sunPosition } from './lake-art';
import type { createLake } from './lake-renderer';

const section = document.querySelector<HTMLElement>('.lake-scene');
const poster = section?.querySelector<HTMLImageElement>('[data-lake-poster]');
const canvas = section?.querySelector<HTMLCanvasElement>('[data-lake-canvas]');
const sun = section?.querySelector<HTMLButtonElement>('[data-lake-sun]');
const ripple = section?.querySelector<HTMLButtonElement>('[data-lake-ripple]');
const pause = section?.querySelector<HTMLButtonElement>('[data-lake-pause]');
const tools = section?.querySelector<HTMLElement>('[data-lake-tools]');
const hint = section?.querySelector<HTMLElement>('[data-lake-hint]');

if (section && poster && canvas && sun && ripple && pause && tools && hint) {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let lake: ReturnType<typeof createLake> | undefined;
    let crop: ReturnType<ReturnType<typeof createLake>['resize']> | undefined;
    let loading = false;
    let unavailable = false;
    let painted = false;
    let lostContext = false;
    let nearby = false;
    let visible = false;
    let paused = false;
    let frame = 0;
    let previous = 0;
    let time = 0;
    let glow = 0;
    let hovered = false;
    let lastFlash = -10;
    let press: { pointer: number; x: number; y: number } | undefined;

    const resize = () => {
        if (!lake || lostContext || preference.matches || !canvas.clientWidth || !canvas.clientHeight) return;
        crop = lake.resize(canvas.clientWidth, canvas.clientHeight);
        sun.style.left = ((sunPosition.x - crop.x) / crop.width * 100) + '%';
        sun.style.top = ((sunPosition.y - crop.y) / crop.height * 100) + '%';
        lake.draw(time, glow);
        painted = lake.hasPaintedArt();
        sync();
    };

    const animate = (now: number) => {
        const step = Math.max(0, Math.min((now - previous) / 1000, .05));
        previous = now;
        time += step;
        const flash = Math.exp(-Math.max(0, time - lastFlash) * 2.4);
        const target = Math.max(hovered ? .55 : 0, flash);
        glow += (target - glow) * (1 - Math.exp(-step * 6));
        lake?.draw(time, glow);
        frame = requestAnimationFrame(animate);
    };

    const sync = () => {
        const ready = painted && !lostContext && !preference.matches;
        section.classList.toggle('lake-is-ready', ready);
        tools.hidden = !ready;
        sun.hidden = !ready;
        sun.disabled = paused;
        ripple.disabled = paused;

        if (ready && !paused && visible && !document.hidden) {
            if (!frame) {
                previous = performance.now();
                frame = requestAnimationFrame(animate);
            }
        } else if (frame) {
            cancelAnimationFrame(frame);
            frame = 0;
        }
    };

    const prepare = async () => {
        if (!nearby || lake || loading || unavailable || preference.matches) return;
        loading = true;
        try {
            const [{ createLake }] = await Promise.all([import('./lake-renderer'), poster.decode()]);
            if (preference.matches) return;
            lake = createLake(canvas, poster);
            resize();
        } catch {
            lake?.dispose();
            lake = undefined;
            painted = false;
            unavailable = true;
        } finally {
            loading = false;
            sync();
        }
    };

    canvas.addEventListener('pointerdown', (event) => {
        if (event.isPrimary && event.button === 0) {
            press = { pointer: event.pointerId, x: event.clientX, y: event.clientY };
        }
    });
    canvas.addEventListener('pointercancel', () => { press = undefined; });
    canvas.addEventListener('pointerup', (event) => {
        if (press?.pointer !== event.pointerId) return;
        const movement = Math.hypot(event.clientX - press.x, event.clientY - press.y);
        press = undefined;
        if (!lake || paused || !crop || movement > 12) return;

        const bounds = canvas.getBoundingClientRect();
        const x = crop.x + (event.clientX - bounds.left) / bounds.width * crop.width;
        const y = crop.y + (event.clientY - bounds.top) / bounds.height * crop.height;
        if (isWater(x, y)) lake.ripple(x, y, time);
    });

    ripple.addEventListener('click', () => { lake?.ripple(.61, .56, time); });
    sun.addEventListener('pointerenter', (event) => { hovered = event.pointerType === 'mouse'; });
    sun.addEventListener('pointerleave', () => { hovered = false; });
    sun.addEventListener('click', () => { lastFlash = time; });
    pause.addEventListener('click', () => {
        paused = !paused;
        pause.textContent = paused ? 'Reanudar escena' : 'Pausar escena';
        hint.textContent = paused ? 'Escena en pausa.' : 'Toca el lago o el sol.';
        sync();
    });

    canvas.addEventListener('webglcontextlost', (event) => {
        event.preventDefault();
        lostContext = true;
        painted = false;
        sync();
    });
    canvas.addEventListener('webglcontextrestored', () => {
        // Let Three.js rebuild its WebGL state before validating the next frame.
        queueMicrotask(() => {
            lostContext = false;
            resize();
        });
    });

    document.addEventListener('visibilitychange', sync);
    preference.addEventListener('change', () => {
        resize();
        sync();
        void prepare();
    });
    new ResizeObserver(resize).observe(section);

    new IntersectionObserver(([entry]) => {
        nearby = entry.isIntersecting;
        void prepare();
    }, { rootMargin: '240px 0px' }).observe(section);

    new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        sync();
    }).observe(section);
}
