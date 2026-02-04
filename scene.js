/* ========================================
   THREE.JS 3D HERO SCENE - REFERENCE MATCH
   ======================================== */

// Shader for Water Ripple Effect
const WaterShader = {
    uniforms: {
        'time': { value: 0 },
        'tDiffuse': { value: null },
        'baseColor': { value: new THREE.Color(0xd4c5c1) },
        'waterColor': { value: new THREE.Color(0x7b6b6b) },
        'mousePos': { value: new THREE.Vector2(0, 0) },
        'mouseVel': { value: new THREE.Vector2(0, 0) }
    },
    vertexShader: `
        varying vec2 vUv;
        varying vec3 vPosition;
        uniform float time;
        uniform vec2 mousePos;
        uniform vec2 mouseVel;

        void main() {
            vUv = uv;
            vPosition = position;
            
            vec3 pos = position;
            
            // Simple ripple based on mouse distance
            float dist = distance(uv, mousePos * 0.5 + 0.5);
            float ripple = sin(dist * 50.0 - time * 2.0) * exp(-dist * 5.0) * length(mouseVel) * 0.1;
            
            // General waves
            float wave = sin(pos.x * 0.5 + time) * 0.1 + cos(pos.y * 0.5 + time * 0.8) * 0.1;
            
            pos.z += ripple + wave;
            
            gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
    `,
    fragmentShader: `
        uniform vec3 baseColor;
        uniform vec3 waterColor;
        varying vec2 vUv;
        varying vec3 vPosition;
        
        void main() {
            // Mix colors based on height/wave
            float height = vPosition.z;
            vec3 color = mix(baseColor, waterColor, height * 0.5 + 0.5);
            
            // Add some "specular" fake reflection
            float specular = pow(max(0.0, height), 2.0) * 0.5;
            
            gl_FragColor = vec4(color + specular, 0.8);
        }
    `
};

class HeroSceneScene {
    constructor() {
        this.canvas = document.getElementById('heroCanvas');
        if (!this.canvas) return;

        this.width = window.innerWidth;
        this.height = window.innerHeight;

        this.mouse = new THREE.Vector2();
        this.targetMouse = new THREE.Vector2();
        this.mouseVel = new THREE.Vector2();
        this.lastMouse = new THREE.Vector2();

        this.init();
    }

    init() {
        // Scene Setup
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0xe6d5d0); // Pinkish beige background
        this.scene.fog = new THREE.FogExp2(0xe6d5d0, 0.02);

        // Camera
        this.camera = new THREE.PerspectiveCamera(45, this.width / this.height, 0.1, 100);
        this.camera.position.set(0, 2, 12);
        this.camera.lookAt(0, 1, 0);

        // Renderer - Robust settings
        try {
            this.renderer = new THREE.WebGLRenderer({
                canvas: this.canvas,
                antialias: true,
                alpha: true,
                powerPreference: 'default' // Changed from high-performance for compatibility
            });

            this.renderer.setSize(this.width, this.height);
            this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5)); // Limit pixel ratio for performance
            this.renderer.shadowMap.enabled = true;
            this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        } catch (error) {
            console.error('WebGL Initialization Failed:', error);
            this.handleWebGLError();
            return;
        }

        // Elements
        this.createLighting();
        this.createArchitecture();
        this.createWater();
        this.createStairs();
        this.createSphere();
        this.createRocks();

        // Events
        window.addEventListener('resize', this.onResize.bind(this));
        window.addEventListener('mousemove', this.onMouseMove.bind(this));

        // Animation Loop
        this.clock = new THREE.Clock();
        this.animate();
    }

    handleWebGLError() {
        if (this.canvas) {
            this.canvas.parentElement.innerHTML += '<div style="position:absolute; top:50%; left:50%; transform:translate(-50%, -50%); color:#333; text-align:center;">WebGL not supported on this device.<br>Please try a different browser.</div>';
        }
    }

    createLighting() {
        // Ambient Light (Soft Pink)
        const ambientLight = new THREE.AmbientLight(0xffdec9, 0.6);
        this.scene.add(ambientLight);

        // Sun Light (Directional)
        const sunLight = new THREE.DirectionalLight(0xffffff, 1);
        sunLight.position.set(5, 10, 5);
        sunLight.castShadow = true;
        sunLight.shadow.mapSize.width = 2048;
        sunLight.shadow.mapSize.height = 2048;
        sunLight.shadow.camera.near = 0.5;
        sunLight.shadow.camera.far = 50;
        this.scene.add(sunLight);

        // Accent Light (Purple/Blue for atmosphere)
        const accentLight = new THREE.PointLight(0x8a94ff, 0.5);
        accentLight.position.set(-5, 5, -5);
        this.scene.add(accentLight);
    }

    createArchitecture() {
        const wallMaterial = new THREE.MeshStandardMaterial({
            color: 0xeecbc4, // Pinkish plaster
            roughness: 0.9,
            metalness: 0.0
        });

        // Archways (Left Side)
        // Simulated with boxes for simplicity and performance in vanilla Three.js
        const archWidth = 1.5;
        const archHeight = 6;
        const archDepth = 1.0;

        // Left Column
        const col1 = new THREE.Mesh(new THREE.BoxGeometry(1, 8, 2), wallMaterial);
        col1.position.set(-6, 4, -2);
        col1.castShadow = true;
        col1.receiveShadow = true;
        this.scene.add(col1);

        // Middle Column (Arch separator)
        const col2 = new THREE.Mesh(new THREE.BoxGeometry(1, 8, 2), wallMaterial);
        col2.position.set(-3, 4, -2);
        col2.castShadow = true;
        col2.receiveShadow = true;
        this.scene.add(col2);

        // Arch Tops (Approximated with spheres/cylinders or just simple lintels)
        const archTop1 = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 2, 32, 1, false, 0, Math.PI), wallMaterial);
        archTop1.rotation.y = Math.PI / 2;
        archTop1.position.set(-4.5, 6, -2);
        // this.scene.add(archTop1); // Clipping/Boolean is hard, sticking to blocky arch look for "modern" feel

        // Lintel across top
        const lintel = new THREE.Mesh(new THREE.BoxGeometry(6, 2, 2), wallMaterial);
        lintel.position.set(-4.5, 7, -2);
        lintel.castShadow = true;
        this.scene.add(lintel);

        // Back Wall
        const backWall = new THREE.Mesh(new THREE.BoxGeometry(30, 20, 1), wallMaterial);
        backWall.position.set(0, 10, -10);
        backWall.receiveShadow = true;
        this.scene.add(backWall);

        // Right Wall Structure
        const rightWall = new THREE.Mesh(new THREE.BoxGeometry(5, 15, 5), wallMaterial);
        rightWall.position.set(10, 7.5, -5);
        rightWall.receiveShadow = true;
        rightWall.castShadow = true;
        this.scene.add(rightWall);
    }

    createWater() {
        // High resolution plane for ripples
        const geometry = new THREE.PlaneGeometry(30, 15, 64, 64);

        // Custom simple water material
        this.waterMaterial = new THREE.MeshStandardMaterial({
            color: 0x9fb8ad,
            roughness: 0.1,
            metalness: 0.8,
            transparent: true,
            opacity: 0.8,
            envMapIntensity: 1
        });

        // Note: For true ripple shader we'd need ShaderMaterial, but MeshStandard is better for lighting/shadows.
        // We will animate the VERTICES instead for the ripple effect.

        this.water = new THREE.Mesh(geometry, this.waterMaterial);
        this.water.rotation.x = -Math.PI / 2;
        this.water.position.y = -1;
        this.water.receiveShadow = true;
        this.scene.add(this.water);

        // Original vertex positions for ripple math
        this.waterPositions = this.water.geometry.attributes.position.array.slice();
    }

    createStairs() {
        const stairMaterial = new THREE.MeshStandardMaterial({
            color: 0xf2dcd6,
            roughness: 0.8
        });

        const stairsGroup = new THREE.Group();

        const steps = 6;
        const width = 6;
        const depth = 0.8;
        const height = 0.3;

        for (let i = 0; i < steps; i++) {
            const step = new THREE.Mesh(
                new THREE.BoxGeometry(width, height, depth),
                stairMaterial
            );
            step.position.set(0, i * height - 0.5, -3 - (i * depth));
            step.castShadow = true;
            step.receiveShadow = true;
            stairsGroup.add(step);
        }

        stairsGroup.position.set(0, 0, 1);
        this.scene.add(stairsGroup);
    }

    createSphere() {
        const geometry = new THREE.SphereGeometry(1.5, 64, 64);
        const material = new THREE.MeshPhysicalMaterial({
            color: 0xffffff,
            metalness: 0.1,
            roughness: 0.1,
            transmission: 0.6, // Glass-like
            thickness: 1.5,
            ior: 1.5,
            reflectivity: 0.8,
            iridescence: 1,
            iridescenceIOR: 1.3,
            clearcoat: 1
        });

        this.sphere = new THREE.Mesh(geometry, material);
        this.sphere.position.set(5, 1.5, -2);
        this.sphere.castShadow = true;
        this.scene.add(this.sphere);
    }

    createRocks() {
        const rockMaterial = new THREE.MeshStandardMaterial({
            color: 0x8c8c7a,
            roughness: 0.9
        });

        // Large rock right
        const rock1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), rockMaterial);
        rock1.position.set(6, -0.5, 3);
        rock1.scale.set(1.5, 1, 1.2);
        rock1.rotation.set(0.5, 1, 0);
        rock1.castShadow = true;
        rock1.receiveShadow = true;
        this.scene.add(rock1);

        // Small rock left
        const rock2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.5, 0), rockMaterial);
        rock2.position.set(-6, -0.8, 1);
        rock2.rotation.set(Math.random(), Math.random(), Math.random());
        rock2.castShadow = true;
        rock2.receiveShadow = true;
        this.scene.add(rock2);
    }

    onResize() {
        this.width = window.innerWidth;
        this.height = window.innerHeight;

        this.camera.aspect = this.width / this.height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(this.width, this.height);
    }

    onMouseMove(event) {
        // Update mouse position for camera parallax
        const x = (event.clientX / this.width) * 2 - 1;
        const y = -(event.clientY / this.height) * 2 + 1;

        this.targetMouse.set(x, y);

        // Calculate velocity for ripples
        this.mouseVel.subVectors(this.targetMouse, this.lastMouse).multiplyScalar(10);
        this.lastMouse.copy(this.targetMouse);

        // Raycaster for water ripples
        const raycaster = new THREE.Raycaster();
        raycaster.setFromCamera({ x, y }, this.camera);
        const intersects = raycaster.intersectObject(this.water);

        if (intersects.length > 0) {
            this.waterIntersection = intersects[0].point;
        } else {
            this.waterIntersection = null;
        }
    }

    animate() {
        requestAnimationFrame(this.animate.bind(this));

        const time = this.clock.getElapsedTime();
        const delta = this.clock.getDelta();

        // Camera Parallax
        this.camera.position.x += (this.targetMouse.x * 0.5 - this.camera.position.x) * 0.05;
        this.camera.position.y += (this.targetMouse.y * 0.2 + 2 - this.camera.position.y) * 0.05;
        this.camera.lookAt(0, 1.5, 0);

        // Sphere animation (Float)
        this.sphere.position.y = 1.5 + Math.sin(time * 0.5) * 0.2;
        this.sphere.rotation.y = time * 0.1;

        // Water Ripple Animation (Vertex Displacement)
        if (this.water) {
            const positions = this.water.geometry.attributes.position.array;

            for (let i = 0; i < positions.length; i += 3) {
                const x = positions[i];
                const y = positions[i + 1]; // Actually z in local space
                // No, plane is rotated x = -PI/2, so local z is world y (up), local y is world z (depth)
                // PlaneGeometry(width (x), height (y))

                // Reset to baseline
                let z = 0;

                // Gentle Waves
                z += Math.sin(x * 0.5 + time) * 0.1;
                z += Math.cos(positions[i + 1] * 0.3 + time * 0.8) * 0.1;

                // Interactive Ripple
                if (this.waterIntersection) {
                    // Convert world intersection to local
                    // Simplification: just use distance check in x/z plane
                    const dx = x - this.waterIntersection.x;
                    const dy = positions[i + 1] - (-this.waterIntersection.z); // Local y corresponds to world -z approx

                    // Actually let's just use world space
                    // Vertices in world space:
                    const worldPos = new THREE.Vector3(x, positions[i + 1], 0).applyMatrix4(this.water.matrixWorld);

                    const dist = Math.hypot(worldPos.x - this.waterIntersection.x, worldPos.z - this.waterIntersection.z);

                    if (dist < 4.0) {
                        z += Math.sin(dist * 5.0 - time * 10.0) * (1.0 - dist / 4.0) * 0.2;
                    }
                }

                positions[i + 2] = z; // Displace local Z
            }
            this.water.geometry.attributes.position.needsUpdate = true;
            this.water.geometry.computeVertexNormals();
        }

        this.renderer.render(this.scene, this.camera);
    }
}

// Initialize
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => new HeroSceneScene());
} else {
    new HeroSceneScene();
}
