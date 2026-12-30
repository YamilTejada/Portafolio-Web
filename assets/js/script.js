// 1.Inicializar AOS (Para las animaciones de la página web)
if (window.AOS) {
    AOS.init({
        once: true,
        offset: 100,
        duration: 800,
        easing: 'ease-out-cubic',
    });
}



//2.Animación de las frases en HERO
const words = ["Experiencias Digitales.", "Interfaces que Enamoran.", "Soluciones Web.", "Diseño UX/UI."];
let i = 0;
let isDeleting = false; 

function typeWriter() {

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const heading = document.getElementById("typewriter");
    if (!heading) return;
    let j = 0; 

    function loop() {
        const currentWord = words[i];
        
        heading.textContent = currentWord.substring(0, j);
        
        if (isDeleting) {
            j--;
        } else {
            j++;
        }

        if (!isDeleting && j === currentWord.length) {

            isDeleting = true;
            setTimeout(loop, 2000); 

        } else if (isDeleting && j === 0) {

            isDeleting = false;
            i = (i + 1) % words.length; 
            setTimeout(loop, 500); 

        } else {

            setTimeout(loop, isDeleting ? 50 : 100);
        }
    }
    loop();
}

if (document.getElementById('navbar')) {
    // 3. Navegación
    const navbar = document.getElementById('navbar');
    const menuButton = document.getElementById('mobile-toggle');
    const mobileMenu = document.getElementById('mobile-menu');
    const desktopNav = window.matchMedia('(min-width: 768px)');

    function updateNavbar() {
        navbar.classList.toggle('scrolled', window.scrollY > 50);
    }

    function setMobileMenu(open) {
        mobileMenu.hidden = !open;
        menuButton.setAttribute('aria-expanded', String(open));
    }

    updateNavbar();
    window.addEventListener('scroll', updateNavbar, { passive: true });
    menuButton.hidden = false;
    menuButton.addEventListener('click', () => setMobileMenu(mobileMenu.hidden));

    navbar.addEventListener('click', (event) => {
        const link = event.target.closest('#mobile-menu a, .logo');
        if (!link || mobileMenu.hidden) return;

        setMobileMenu(false);
        const section = document.getElementById(link.hash.slice(1));
        if (section) {
            section.tabIndex = -1;
            section.focus({ preventScroll: true });
        }
    });

    document.addEventListener('click', (event) => {
        if (!mobileMenu.hidden && !navbar.contains(event.target)) setMobileMenu(false);
    });

    navbar.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape' || mobileMenu.hidden) return;
        event.preventDefault();
        setMobileMenu(false);
        menuButton.focus();
    });

    desktopNav.addEventListener('change', () => setMobileMenu(false));
}

document.addEventListener('DOMContentLoaded', typeWriter);


// 4. Visor de certificados
const pdfModal = document.getElementById('pdf-modal');
if (pdfModal) {
    const pdfFrame = document.getElementById('pdf-frame');
    const pdfTitle = document.getElementById('pdf-title');
    const pdfLink = pdfModal.querySelector('.modal-open-pdf');
    const pdfCloseButton = pdfModal.querySelector('.modal-close');
    let pdfTrigger = null;

    function openPdf(trigger) {
        const title = trigger.querySelector('.cert-title').textContent.trim();

        pdfTrigger = trigger;
        pdfTitle.textContent = title;
        pdfFrame.title = `Certificado ${title}`;
        pdfFrame.src = `${trigger.href}#toolbar=0&view=Fit`;
        pdfLink.href = trigger.href;

        document.documentElement.classList.add('pdf-modal-open');
        pdfModal.showModal();
        pdfCloseButton.focus({ preventScroll: true });
    }

    function closePdf() {
        if (!pdfModal.open) return;

        pdfModal.close();
        pdfFrame.removeAttribute('src');
        pdfLink.removeAttribute('href');
        document.documentElement.classList.remove('pdf-modal-open');
        pdfTrigger?.focus({ preventScroll: true });
        pdfTrigger = null;
    }

    document.querySelector('.certificates-grid').addEventListener('click', (event) => {
        const trigger = event.target.closest('.cert-card');
        if (!trigger || event.defaultPrevented || event.ctrlKey || event.metaKey ||
            event.shiftKey || event.altKey || typeof pdfModal.showModal !== 'function') return;

        event.preventDefault();
        openPdf(trigger);
    });

    pdfCloseButton.addEventListener('click', closePdf);

    pdfModal.addEventListener('cancel', (event) => {
        event.preventDefault();
        closePdf();
    });

    pdfModal.addEventListener('click', (event) => {
        if (event.target === pdfModal) closePdf();
    });

    pdfModal.addEventListener('keydown', (event) => {
        if (event.key !== 'Tab') return;

        const boundary = event.shiftKey ? pdfLink : pdfCloseButton;
        if (document.activeElement === boundary) {
            event.preventDefault();
            (event.shiftKey ? pdfCloseButton : pdfLink).focus();
        }
    });
}
