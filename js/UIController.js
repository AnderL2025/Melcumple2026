class UIController {
    constructor() {
        // Modelado de datos estricto con los 10 fragmentos de audio e interfaz secuencial
        this.fragments = [
            { text: "¿Cómo estás corazón? Estoy aquí para dedicarte unas palabras mediante este pequeño detalle. Quería decirte lo mucho que significas para mí y por eso hice este programa pensando únicamente en ti, puede que lo veas como código o palabras simples, pero son sentimientos que nacieron gracias a ti.", audio: "assets/Dj01.mp3" },
            { text: "Hoy es tu cumpleaños. Y más que celebrar un año de vida, quiero celebrar la increíble persona que eres. La mujer que se levanta incluso cuando esta cansada, que lucha por sus sueños y que se que tanto se esfuerza por salir adelante y demostrar cada día ser mejor, estoy muy orgulloso de ti mi niña.", audio: "assets/Dj02.mp3" },
            { text: "A veces pienso en todo lo que hemos vivido, los momentos fáciles, los momentos felices, las dudas, los errores, los malentendidos y los días complicados, pero si algo he aprendido es que el amor no se demuestra cuando todo es perfecto sino cuando dos personas deciden elegirse mutuamente.", audio: "assets/Dj03.mp3" },
            { text: "Sabes, admiro la forma en cómo luchas cada día y enfrentas la vida, y cada vez que consigues algo por pequeño que parezca, yo también me siento feliz. Porque verte crecer se ha convertido en una de mis mayores alegrías.", audio: "assets/Dj04.mp3" },
            { text: "Si pudiera describir lo que significas para mí, no me alcanzarían las palabras. Porque eres la niña que alegra siempre mi corazón. Gracias, gracias por cada abrazo, cada conversación, por cada momento en que me hiciste sentir querido y sobre todo, gracias por quedarte.", audio: "assets/Dj05.mp3" },
            { text: "Quiero que este nuevo año de tu vida esté lleno de cosas muy bonitas, cumplas tus metas, y encuentres siempre motivos para sonreír todos los días, y que nunca olvides lo fuerte, capaz, e increíble que eres. Y lo importante que eres para mí.", audio: "assets/Dj06.mp3" },
            { text: "Mientras la vida me permita seguir a tu lado, estaré acompañándote siempre, y aunque no sé exactamente qué pueda traernos el futuro, estoy seguro que serán cosas muy lindas para ambos, donde podremos seguir escribiendo cada capítulo de nuestra historia juntos.", audio: "assets/Dj07.mp3" },
            { text: "Este programa tiene un propósito, recordarte que entre millones de personas, eres una de las mejores casualidades que me pudieron ocurrir. Mi niña, gracias por existir, por ser tú, y por hacer cada día de mi vida mejor.", audio: "assets/Dj08.mp3" },
            { text: "Esta noche, los fuegos artificiales iluminarán el cielo, para celebrar tu cumpleaños. Pero ninguno brillará tanto como lo has hecho tú en mi vida desde que llegaste. Porque mientras ellos duran solo unos segundos, tu luz permanece conmigo siempre, iluminando la mayor de las oscuridades.", audio: "assets/Dj09.mp3" },
            { text: "¡Feliz cumpleaños, mi amor!, mi lugar favorito siempre será aquel donde estés tú, te amo mucho....", audio: "assets/Dj10.mp3" }
        ];
        
        this.currentIndex = 0;
        this.currentAudio = null;
        
        this.els = {
            intro: document.getElementById('intro-screen'),
            story: document.getElementById('story-screen'),
            finale: document.getElementById('finale-screen'),
            startBtn: document.getElementById('start-btn'),
            skipBtn: document.getElementById('skip-btn'),
            dialogText: document.getElementById('dialog-text'),
            progressFill: document.getElementById('progress-fill')
        };

        this.bindEvents();
    }

    bindEvents() {
        this.els.startBtn.addEventListener('click', () => this.start());
        this.els.skipBtn.addEventListener('click', () => this.next());
    }

    start() {
        this.switchScreen(this.els.intro, this.els.story);
        this.renderFragment();
    }

    switchScreen(hideEl, showEl) {
        gsap.to(hideEl, { 
            opacity: 0, duration: 0.6, 
            onComplete: () => {
                hideEl.classList.add('hidden-view');
                showEl.classList.remove('hidden-view');
                gsap.fromTo(showEl, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out" });
            }
        });
    }

    renderFragment() {
        if (this.currentIndex >= this.fragments.length) {
            this.end();
            return;
        }

        const fragment = this.fragments[this.currentIndex];
        
        gsap.to(this.els.dialogText, { opacity: 0, y: -5, duration: 0.25, onComplete: () => {
            this.els.dialogText.textContent = fragment.text;
            gsap.to(this.els.dialogText, { opacity: 1, y: 0, duration: 0.5 });
        }});

        const progressPercentage = ((this.currentIndex + 1) / this.fragments.length) * 100;
        this.els.progressFill.style.width = `${progressPercentage}%`;

        if(this.currentAudio) {
            this.currentAudio.pause();
            this.currentAudio.onended = null;
        }

        this.currentAudio = new Audio(fragment.fragments ? fragment.audio : fragment.audio);
        this.currentAudio.play().catch(err => {
            console.warn("Reproducción automática bloqueada por políticas del navegador.", err);
        });

        this.currentAudio.onended = () => this.next();
    }

    next() {
        this.currentIndex++;
        this.renderFragment();
    }

    end() {
        // 1. Detener el último fragmento de voz (Dj10.mp3) si aún se está ejecutando
        if (this.currentAudio) {
            this.currentAudio.pause();
        }
        
        // 2. Instanciar y reproducir de forma inmediata la música de fondo final
        const backgroundMusic = new Audio('assets/piano.mp3');
        backgroundMusic.loop = true;   // Mantiene el bucle infinito mientras miren la pantalla final
        backgroundMusic.volume = 0.75; // Nivel de ganancia óptimo para no saturar con los fuegos artificiales
        
        backgroundMusic.play().catch(err => {
            console.error("El navegador bloqueó la música de fondo final:", err);
        });

        // 3. Transición de pantalla hacia el Feliz Cumpleaños
        this.switchScreen(this.els.story, this.els.finale);
        
        // 4. Clímax: Lanzamiento masivo automatizado de fuegos artificiales
        setInterval(() => {
            if(window.engine3D) {
                window.engine3D.spawn((Math.random() - 0.5) * 350, Math.random() * 110 + 60, -Math.random() * 100);
            }
        }, 400);
    }
}