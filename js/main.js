/**
 * PUNTO DE ENTRADA CENTRAL (BOOTSTRAP)
 * Inicialización unificada de los módulos desacoplados una vez cargada la estructura DOM.
 */
document.addEventListener('DOMContentLoaded', () => {
    // Instanciación global segura expuesta en el objeto window para comunicación cruzada limpia
    window.engine3D = new FireworksEngine();
    window.uiController = new UIController();
    
    // Entrada elegante de la tarjeta de presentación con escalado GSAP
    gsap.fromTo(".glass-card", 
        { scale: 0.92, opacity: 0 }, 
        { scale: 1, opacity: 1, duration: 1.4, ease: "power4.out" }
    );
});