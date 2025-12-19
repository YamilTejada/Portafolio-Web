// 1.Inicializar AOS (Para las animaciones de la página web)
AOS.init({
    once: true, 
    offset: 100, 
    duration: 800,
    easing: 'ease-out-cubic',
});



//2.Animación de las frases en HERO
const words = ["Experiencias Digitales.", "Interfaces que Enamoran.", "Soluciones Web.", "Diseño UX/UI."];
let i = 0;
let isDeleting = false; 

function typeWriter() {

    const heading = document.getElementById("typewriter");
    let j = 0; 

    function loop() {
        const currentWord = words[i];
        
        heading.innerHTML = currentWord.substring(0, j);
        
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

//3. Efecto NavBar
window.addEventListener('scroll', () => {
    const navbar = document.getElementById('navbar');
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});


const btn = document.getElementById('mobile-toggle');
const menu = document.getElementById('mobile-menu');

btn.addEventListener('click', () => {
    menu.classList.toggle('active');
});

function closeMenu() {
    menu.classList.remove('active');
}


document.addEventListener('DOMContentLoaded', typeWriter);


//4.Formato PDF


function openPdf(pdfPath) {
    const modal = document.getElementById('pdf-modal');
    const iframe = document.getElementById('pdf-frame');
    
    // Aquí es donde se carga el PDF que pasaste en el onclick
    iframe.src = pdfPath;
    
    modal.classList.add('active');
    document.body.style.overflow = 'hidden'; // Evita scroll fondo
}

function closePdf() {
    const modal = document.getElementById('pdf-modal');
    const iframe = document.getElementById('pdf-frame');
    
    modal.classList.remove('active');
    document.body.style.overflow = 'auto'; // Reactiva scroll
    
    // Limpiar iframe después de cerrar para ahorrar memoria
    setTimeout(() => {
        iframe.src = '';
    }, 300);
}

// Cerrar con tecla ESC
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closePdf();
});