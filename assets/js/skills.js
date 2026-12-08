(() => {
    const catalog = document.querySelector('#skills .skills-catalog');
    if (!catalog) return;

    const dragThreshold = 6;
    const dragInset = 4;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let selection = null;
    let gesture = null;
    let suppressedClick = null;

    function selectSkill(next) {
        if (selection) {
            selection.button.setAttribute('aria-pressed', 'false');
            if (selection.status !== next?.status) selection.status.textContent = '';
        }
        selection = next;
        if (selection) {
            selection.button.setAttribute('aria-pressed', 'true');
            selection.status.textContent = selection.button.parentElement.dataset.description;
        }
    }

    function startGesture(event, button, group) {
        if (event.button !== 0 || !event.isPrimary || gesture) return;

        // A fresh press can select even if the browser omitted the preceding drag's click.
        suppressedClick = null;
        const slot = button.parentElement.getBoundingClientRect();
        const bounds = group.getBoundingClientRect();
        const controller = new AbortController();
        const listeners = { signal: controller.signal };

        gesture = {
            button,
            controller,
            pointerId: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            minX: bounds.left + dragInset - slot.left,
            maxX: bounds.right - dragInset - slot.right,
            minY: bounds.top + dragInset - slot.top,
            maxY: bounds.bottom - dragInset - slot.bottom,
            x: 0,
            y: 0,
            frame: null,
            dragging: false,
        };

        window.addEventListener('pointermove', moveGesture, { ...listeners, passive: true });
        window.addEventListener('pointerup', finishPointer, listeners);
        window.addEventListener('pointercancel', finishPointer, listeners);
        button.addEventListener('lostpointercapture', finishPointer, listeners);
        window.addEventListener('resize', endGesture, listeners);
        window.addEventListener('blur', endGesture, listeners);
    }

    function renderGesture() {
        const active = gesture;
        active.frame = null;
        const distance = Math.hypot(active.x, active.y);
        const squash = reducedMotion.matches ? 0 : Math.min(distance / 320, 0.09);
        // Only shrink towards the centre so the deformed bubble stays within its bounds.
        const scaleX = distance ? 1 - squash * Math.abs(active.y) / distance : 1;
        const scaleY = distance ? 1 - squash * Math.abs(active.x) / distance : 1;
        active.button.style.transform =
            'translate3d(' + active.x + 'px, ' + active.y + 'px, 0) scale(' + scaleX + ', ' + scaleY + ')';
    }

    function moveGesture(event) {
        const active = gesture;
        if (!active || event.pointerId !== active.pointerId) return;

        const dx = event.clientX - active.startX;
        const dy = event.clientY - active.startY;
        if (!active.dragging) {
            if (Math.hypot(dx, dy) < dragThreshold) return;
            if (event.pointerType === 'touch' && Math.abs(dx) <= Math.abs(dy)) {
                endGesture();
                return;
            }

            try {
                active.button.setPointerCapture(active.pointerId);
            } catch {
                endGesture();
                return;
            }
            active.dragging = true;
            active.button.classList.add('is-dragging');
        }

        active.x = Math.max(active.minX, Math.min(dx, active.maxX));
        active.y = Math.max(active.minY, Math.min(dy, active.maxY));
        if (active.frame === null) active.frame = requestAnimationFrame(renderGesture);
    }

    function finishPointer(event) {
        if (event.pointerId === gesture?.pointerId) endGesture();
    }

    function endGesture() {
        const active = gesture;
        if (!active) return;

        gesture = null;
        active.controller.abort();
        if (active.frame !== null) cancelAnimationFrame(active.frame);
        if (active.dragging) {
            suppressedClick = active.button;
            active.button.classList.remove('is-dragging');
            active.button.style.removeProperty('transform');
        }
        if (active.button.hasPointerCapture(active.pointerId)) {
            active.button.releasePointerCapture(active.pointerId);
        }
    }

    for (const group of catalog.querySelectorAll('.skills-group')) {
        const detail = document.createElement('div');
        detail.className = 'skill-detail';

        const status = document.createElement('p');
        status.setAttribute('role', 'status');
        status.setAttribute('aria-atomic', 'true');
        detail.append(status);

        for (const cell of group.querySelectorAll('li[data-skill]')) {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'skill-bubble';
            button.setAttribute('aria-pressed', 'false');
            button.append(...cell.childNodes);
            cell.append(button);
            cell.classList.remove('skill-bubble');

            // Overlap the invisible descriptions to reserve the tallest one in this group.
            const spacer = document.createElement('p');
            spacer.className = 'skill-detail-spacer';
            spacer.setAttribute('aria-hidden', 'true');
            spacer.textContent = cell.dataset.description;
            detail.append(spacer);
        }

        group.append(detail);

        group.addEventListener('pointerdown', (event) => {
            const button = event.target.closest('button.skill-bubble');
            if (button) startGesture(event, button, group);
        });

        group.addEventListener('click', (event) => {
            const button = event.target.closest('button.skill-bubble');
            if (!button) return;
            if (event.detail !== 0 && button === suppressedClick) {
                suppressedClick = null;
                event.preventDefault();
                return;
            }

            selectSkill(selection?.button === button ? null : { button, status });
        });
    }

    catalog.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape' || (!selection && !gesture)) return;
        event.preventDefault();
        endGesture();
        selectSkill(null);
    });
})();
