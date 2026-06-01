class FireworksEngine {
    constructor() {
        this.container = document.getElementById('webgl-container');
        this.fireworks = [];
        this.init();
    }

    init() {
        // Escena y Parámetros Atmosféricos oscuros
        this.scene = new THREE.Scene();
        this.scene.fog = new THREE.FogExp2(0x020105, 0.0015);

        this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.camera.position.set(0, 15, 220);

        // Renderizado PBR de Alta Gama
        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.8; // Exposición forzada para Bloom radiante
        this.container.appendChild(this.renderer.domElement);

        // Plano de Agua Reflectiva Procedural Espejada
        const floorGeo = new THREE.PlaneGeometry(3000, 3000);
        const floorMat = new THREE.MeshStandardMaterial({
            color: 0x04020a, roughness: 0.08, metalness: 0.95
        });
        const floor = new THREE.Mesh(floorGeo, floorMat);
        floor.rotation.x = -Math.PI / 2;
        floor.position.y = -35;
        this.scene.add(floor);

        // Post-Procesado Avanzado (Filtro de Brillo Bloom Cinemático)
        const renderPass = new THREE.RenderPass(this.scene, this.camera);
        this.bloomPass = new THREE.UnrealBloomPass(
            new THREE.Vector2(window.innerWidth, window.innerHeight),
            2.6, // Fuerza del destello
            0.6, // Radio
            0.08 // Umbral estricto para iluminar solo partículas de energía
        );
        this.composer = new THREE.EffectComposer(this.renderer);
        this.composer.addPass(renderPass);
        this.composer.addPass(this.bloomPass);

        // Textura Alfa alfa-difuminada generada por Canvas matemático
        this.particleTexture = this.createGlowTexture();

        // Escuchadores del Sistema
        window.addEventListener('resize', () => this.resize());
        this.container.addEventListener('click', (e) => this.launchManual(e));

        this.animate();
    }

    createGlowTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 32; canvas.height = 32;
        const ctx = canvas.getContext('2d');
        const grad = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
        grad.addColorStop(0, 'rgba(255,255,255,1)');
        grad.addColorStop(0.2, 'rgba(255,255,255,0.9)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 32, 32);
        return new THREE.CanvasTexture(canvas);
    }

    spawn(x, y, z) {
        const colors = [0xff0055, 0x00ffcc, 0xffaa00, 0xaa00ff, 0x00bfff, 0xffffff];
        const colorHex = colors[Math.floor(Math.random() * colors.length)];
        const color = new THREE.Color(colorHex);

        const particleCount = 380; // Densidad física masiva
        const geo = new THREE.BufferGeometry();
        const pos = new Float32Array(particleCount * 3);
        const vel = [];

        for(let i=0; i<particleCount; i++) {
            pos[i*3] = x; pos[i*3+1] = y; pos[i*3+2] = z;
            
            // Distribución esférica perfecta mediante vectores aleatorios polares
            const u = Math.random() * 2 - 1;
            const phi = Math.random() * Math.PI * 2;
            const r = Math.random() * 5.5 + 2.5; // Velocidad de eyección de partículas
            
            vel.push({
                x: Math.sqrt(1 - u*u) * Math.cos(phi) * r,
                y: Math.sqrt(1 - u*u) * Math.sin(phi) * r,
                z: u * r
            });
        }

        geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        const mat = new THREE.PointsMaterial({
            size: 4.5, color: color, map: this.particleTexture,
            blending: THREE.AdditiveBlending, transparent: true, depthWrite: false
        });

        const system = new THREE.Points(geo, mat);
        this.scene.add(system);

        // Fuente de Luz Física para cálculo en tiempo real sobre el espejo de agua
        const light = new THREE.PointLight(colorHex, 6, 250);
        light.position.set(x, y, z);
        this.scene.add(light);

        this.fireworks.push({ system, vel, light, age: 0, maxAge: Math.random() * 30 + 100 });
    }

    launchManual(event) {
        // Conversión espacial de coordenadas de pantalla 2D a espacio cartesiano 3D
        const x = ((event.clientX / window.innerWidth) * 2 - 1) * 180;
        const y = -((event.clientY / window.innerHeight) * 2 - 1) * 110 + 40;
        this.spawn(x, y, -80);
        
        // Disparar destello cromático dinámico sobre la silueta SVG mediante GSAP
        const silhouette = document.getElementById('couple-silhouette');
        if(silhouette) {
            gsap.fromTo(silhouette, 
                { filter: 'drop-shadow(0px -10px 45px rgba(255, 255, 255, 0.9))' },
                { filter: 'drop-shadow(0px -10px 30px rgba(255, 0, 127, 0.35))', duration: 1.2, ease: "power2.out" }
            );
        }
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        // Generación automática controlada para mantener atmósfera viva
        if (Math.random() < 0.03) {
            this.spawn((Math.random() - 0.5) * 320, Math.random() * 90 + 60, (Math.random() - 0.5) * -120);
        }

        // Bucle de integración física y cinemática vectorial
        for (let f = this.fireworks.length - 1; f >= 0; f--) {
            const fw = this.fireworks[f];
            const positions = fw.system.geometry.attributes.position.array;

            for (let i = 0; i < fw.vel.length; i++) {
                const v = fw.vel[i];
                positions[i*3] += v.x;
                positions[i*3+1] += v.y;
                positions[i*3+2] += v.z;
                
                v.y -= 0.045; // Aceleración gravitatoria constante
                v.x *= 0.955; v.y *= 0.955; v.z *= 0.955; // Fricción viscosa atmosférica
            }

            fw.system.geometry.attributes.position.needsUpdate = true;
            fw.age++;
            
            const lifeLeft = 1.0 - (fw.age / fw.maxAge);
            
            // Fase de parpadeo crepitante (Strobe) en la decadencia de la combustión
            if (lifeLeft < 0.3) {
                fw.system.material.opacity = Math.random() > 0.4 ? lifeLeft : 0;
            } else {
                fw.system.material.opacity = lifeLeft;
            }
            
            fw.light.intensity = lifeLeft * 6;

            if (fw.age >= fw.maxAge) {
                this.scene.remove(fw.system);
                this.scene.remove(fw.light);
                fw.system.geometry.dispose();
                fw.system.material.dispose();
                fw.light.dispose();
                this.fireworks.splice(f, 1);
            }
        }

        this.composer.render();
    }

    resize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.composer.setSize(window.innerWidth, window.innerHeight);
    }
}