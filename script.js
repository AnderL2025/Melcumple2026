class FireworksEngine {
    constructor() {
        this.container = document.getElementById('webgl-container');
        this.fireworks = [];
        this.init();
    }
    init() {
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.camera.position.set(0, 15, 200);
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.container.appendChild(this.renderer.domElement);
        this.composer = new THREE.EffectComposer(this.renderer);
        this.composer.addPass(new THREE.RenderPass(this.scene, this.camera));
        this.composer.addPass(new THREE.UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 1.5, 0.4, 0.1));
        this.animate();
    }
    spawn(x, y, z, colorHex) {
        const geo = new THREE.BufferGeometry();
        const positions = new Float32Array(100 * 3);
        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const mat = new THREE.PointsMaterial({ size: 2, color: colorHex, blending: THREE.AdditiveBlending });
        const system = new THREE.Points(geo, mat);
        this.scene.add(system);
        this.fireworks.push({ system, age: 0, maxAge: 60, colorHex });
    }
    animate() {
        requestAnimationFrame(() => this.animate());
        this.fireworks.forEach((fw, i) => {
            if (fw.age === 1) this.flashSilhouette(fw.colorHex);
            fw.age++;
            if (fw.age > fw.maxAge) { this.scene.remove(fw.system); this.fireworks.splice(i, 1); }
        });
        this.composer.render();
    }
    flashSilhouette(hexColor) {
        const el = document.getElementById('couple-silhouette');
        gsap.to(el, { filter: `brightness(2) drop-shadow(0 0 20px #${hexColor.toString(16)})`, duration: 0.2, yoyo: true, repeat: 1, onComplete: () => {
            gsap.set(el, { filter: "brightness(0) drop-shadow(0px -5px 10px rgba(0,0,0,0.8))" });
        }});
    }
}

class UIController {
    constructor() {
        this.playlist = [{text: "Feliz cumpleaños Melanie", audio: "Dj01.mp3"}]; // Añade el resto de tus 10 audios
        this.index = 0;
        document.getElementById('start-btn').onclick = () => this.begin();
    }
    begin() {
        document.getElementById('intro-screen').classList.add('hidden-view');
        document.getElementById('story-screen').classList.remove('hidden-view');
        this.playNext();
    }
    playNext() {
        const track = this.playlist[this.index];
        const audio = new Audio(track.audio);
        audio.play();
        document.getElementById('dialog-text').textContent = track.text;
        audio.onended = () => { if(this.index < 9) { this.index++; this.playNext(); } };
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.gfxEngine = new FireworksEngine();
    window.uiController = new UIController();
});