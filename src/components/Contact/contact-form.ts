const form = document.querySelector<HTMLFormElement>('[data-contact-form]');
const submit = form?.querySelector<HTMLButtonElement>('button[type="submit"]');
const label = form?.querySelector('[data-contact-submit-label]');
const feedback = form?.querySelector('[data-contact-status]');

if (form && submit && label && feedback) {
    const fields = [...form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input, textarea')];
    const requiredText: Record<string, string> = {
        name: 'Escribe tu nombre.',
        email: 'Escribe tu correo electrónico.',
        message: 'Escribe tu mensaje.',
    };

    const validate = (field: HTMLInputElement | HTMLTextAreaElement) => {
        const error = document.getElementById(field.id + '-error')!;
        const message = !field.value.trim() ? requiredText[field.name]
            : field.validity.typeMismatch ? 'Escribe un correo válido, por ejemplo, nombre@ejemplo.com.' : '';
        error.textContent = message;
        error.hidden = !message;
        if (message) field.setAttribute('aria-invalid', 'true');
        else field.removeAttribute('aria-invalid');
        return !message;
    };

    const setStatus = (state: string, text: string) => {
        form.dataset.state = state;
        feedback.textContent = text;
    };

    let sending = false;
    form.noValidate = true;
    form.addEventListener('input', (event) => {
        const field = event.target;
        if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) {
            if (field.hasAttribute('aria-invalid')) validate(field);
            if (form.dataset.state === 'success') setStatus('', '');
        }
    });

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (sending) return;

        const invalid = fields.filter((field) => !validate(field));
        if (invalid.length) {
            setStatus('error', 'Revisa los campos marcados.');
            invalid[0].focus();
            return;
        }

        const data = new FormData(form);
        for (const field of fields) data.set(field.name, field.value.trim());

        sending = true;
        submit.disabled = true;
        fields.forEach((field) => { field.readOnly = true; });
        label.textContent = 'Enviando…';
        setStatus('pending', 'Enviando tu mensaje.');
        const controller = new AbortController();
        const timeout = window.setTimeout(() => controller.abort(), 15000);

        try {
            const response = await fetch(form.action, {
                method: 'POST',
                body: data,
                headers: { Accept: 'application/json' },
                signal: controller.signal,
            });
            if (response.ok) {
                form.reset();
                setStatus('success', '¡Mensaje enviado! Gracias por escribirme.');
            } else if (response.status === 429) {
                setStatus('error', 'Hay demasiados intentos. Espera un momento y vuelve a intentarlo.');
            } else {
                setStatus('error', 'No se pudo enviar. Tus datos siguen aquí para que puedas reintentarlo.');
            }
        } catch {
            setStatus('error', 'No pude confirmar el envío. Tu mensaje sigue aquí.');
        } finally {
            window.clearTimeout(timeout);
            sending = false;
            submit.disabled = false;
            fields.forEach((field) => { field.readOnly = false; });
            label.textContent = 'Enviar mensaje';
        }
    });
}
