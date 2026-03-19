/**
 * GALAXY MULTI-GENERATION EXPERIENCE (S24, S25, S26)
 * Developed for: 1000-line 3D Portfolio
 * Features: Three.js Model Switching, GSAP Transitions, App Ecosystem Sync
 */

import * as THREE from 'three';

/* --- GLOBAL CONSTANTS & STATE --- */
const STATE = {
    isLoaded: false,
    currentGen: 's24',
    mouse: { x: 0, y: 0 },
    target: { x: 0, y: 0 },
    models: {},
    colors: {
        s24: 0x8e8d91, // Titanium Gray
        s25: 0x3e8ede, // Mystic Azure
        s26: 0xffffff  // Prism Chrome
    }
};

/* --- THREE.JS INITIALIZATION --- */
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ 
    antialias: true, 
    alpha: true,
    powerPreference: "high-performance" 
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
container.appendChild(renderer.domElement);

/* --- LIGHTING SYSTEM --- */
const setupLights = () => {
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);

    const mainLight = new THREE.DirectionalLight(0xffffff, 2.5);
    mainLight.position.set(5, 10, 7.5);
    scene.add(mainLight);

    const rimLight = new THREE.SpotLight(0x7c7295, 15);
    rimLight.position.set(-5, 5, -5);
    scene.add(rimLight);
};
setupLights();

/* --- 3D MODEL GENERATOR --- */
const createPhoneModel = (gen) => {
    const phoneGroup = new THREE.Group();
    
    // Body configurations based on generation
    const config = {
        s24: { w: 3.6, h: 7.2, d: 0.38, r: 0.15, m: 0.95 },
        s25: { w: 3.5, h: 7.3, d: 0.34, r: 0.10, m: 0.98 },
        s26: { w: 3.4, h: 7.5, d: 0.30, r: 0.05, m: 1.0 }
    }[gen];

    // Body
    const bodyGeom = new THREE.BoxGeometry(config.w, config.h, config.d);
    const bodyMat = new THREE.MeshPhysicalMaterial({
        color: STATE.colors[gen],
        metalness: config.m,
        roughness: config.r,
        reflectivity: 1,
        clearcoat: 1,
        clearcoatRoughness: 0.05
    });
    const body = new THREE.Mesh(bodyGeom, bodyMat);
    phoneGroup.add(body);

    // Screen
    const screenGeom = new THREE.PlaneGeometry(config.w - 0.1, config.h - 0.1);
    const screenMat = new THREE.MeshStandardMaterial({
        color: 0x050505,
        emissive: 0x111111,
        roughness: 0.05,
        metalness: 0.8
    });
    const screen = new THREE.Mesh(screenGeom, screenMat);
    screen.position.z = config.d / 2 + 0.01;
    phoneGroup.add(screen);

    // Camera Stack
    const camGeom = new THREE.CylinderGeometry(0.3, 0.3, 0.05, 32);
    const camMat = new THREE.MeshStandardMaterial({ color: 0x111111, metalness: 1 });
    
    const camCount = gen === 's26' ? 0 : (gen === 's25' ? 4 : 5);
    for(let i = 0; i < camCount; i++) {
        const cam = new THREE.Mesh(camGeom, camMat);
        cam.rotation.x = Math.PI / 2;
        cam.position.set(0.8, 2.5 - (i * 0.8), -(config.d / 2 + 0.02));
        phoneGroup.add(cam);
    }

    if (gen === 's26') {
        const glowGeom = new THREE.BoxGeometry(config.w + 0.1, config.h + 0.1, config.d + 0.1);
        const glowMat = new THREE.MeshBasicMaterial({ color: 0x3e8ede, transparent: true, opacity: 0.1 });
        const glow = new THREE.Mesh(glowGeom, glowMat);
        phoneGroup.add(glow);
    }

    phoneGroup.visible = (gen === STATE.currentGen);
    scene.add(phoneGroup);
    return phoneGroup;
};

// Initialize Models
STATE.models.s24 = createPhoneModel('s24');
STATE.models.s25 = createPhoneModel('s25');
STATE.models.s26 = createPhoneModel('s26');

camera.position.z = 12;

/* --- APP ECOSYSTEM SYNC --- */
const appOverlay = document.getElementById('app-screen');
const appGrids = {
    s24: document.getElementById('s24-apps'),
    s25: document.getElementById('s25-apps'),
    s26: document.getElementById('s26-apps')
};

const updateAppVisibility = () => {
    const currentModel = STATE.models[STATE.currentGen];
    // Only show apps when phone is relatively forward-facing and we are at the top of the page
    const isForward = Math.abs(currentModel.rotation.y % (Math.PI * 2)) < 0.5;
    const isAtTop = window.scrollY < 500;
    
    if (isForward && isAtTop && STATE.isLoaded) {
        appOverlay.style.opacity = '1';
        appOverlay.style.pointerEvents = 'auto';
        // Follow model rotation slightly
        appOverlay.style.transform = `translate(-50%, -50%) rotateY(${currentModel.rotation.y * 10}deg) rotateX(${currentModel.rotation.x * 10}deg)`;
    } else {
        appOverlay.style.opacity = '0';
        appOverlay.style.pointerEvents = 'none';
    }
};

/* --- UI & INTERACTIVITY --- */
const initUI = () => {
    const switcherBtns = document.querySelectorAll('.gen-btn');
    const sections = {
        s24: document.getElementById('hero'),
        s25: document.getElementById('s25-reveal'),
        s26: document.getElementById('s26-reveal')
    };

    switcherBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const nextGen = btn.getAttribute('data-gen');
            if (nextGen === STATE.currentGen) return;

            switcherBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const oldModel = STATE.models[STATE.currentGen];
            const newModel = STATE.models[nextGen];

            gsap.to(oldModel.rotation, { y: Math.PI * 2, duration: 0.5, onComplete: () => {
                oldModel.visible = false;
                newModel.visible = true;
                newModel.rotation.y = -Math.PI * 2;
                gsap.to(newModel.rotation, { y: 0, duration: 0.5 });
            }});

            document.getElementById('active-model-name').innerText = `Galaxy ${nextGen.toUpperCase()} Ultra`;

            // Switch App Grids
            Object.values(appGrids).forEach(grid => {
                grid.classList.add('hidden');
                grid.classList.remove('active');
            });
            appGrids[nextGen].classList.remove('hidden');
            appGrids[nextGen].classList.add('active');

            Object.values(sections).forEach(s => {
                s.classList.add('hidden');
                s.classList.remove('active');
            });
            sections[nextGen].classList.remove('hidden');
            sections[nextGen].classList.add('active');

            STATE.currentGen = nextGen;
        });
    });

    // App Click Interaction
    document.querySelectorAll('.app-icon').forEach(icon => {
        icon.addEventListener('click', () => {
            const appName = icon.getAttribute('title');
            icon.style.transform = 'scale(0.9)';
            setTimeout(() => icon.style.transform = '', 200);
            console.log(`Launching ${appName}...`);
            // Custom logic for S26 concept apps
            if (STATE.currentGen === 's26') {
                gsap.to(scene.background, { r: 1, g: 1, b: 1, duration: 0.1, yoyo: true, repeat: 1 });
            }
        });
    });

    document.querySelectorAll('.faq-q').forEach(q => {
        q.addEventListener('click', () => {
            const isOpen = q.getAttribute('data-open') === 'true';
            document.querySelectorAll('.faq-q').forEach(other => other.setAttribute('data-open', 'false'));
            q.setAttribute('data-open', !isOpen);
        });
    });

    window.addEventListener('load', () => {
        setTimeout(() => {
            const loader = document.getElementById('loader');
            if (loader) {
                loader.style.opacity = '0';
                setTimeout(() => loader.remove(), 800);
            }
            STATE.isLoaded = true;
            initScrollAnimations();
        }, 1500);
    });
};

/* --- GSAP ANIMATIONS --- */
const initScrollAnimations = () => {
    gsap.registerPlugin(ScrollTrigger);
    
    gsap.to(camera.position, {
        scrollTrigger: {
            trigger: "#camera",
            start: "top bottom",
            end: "top top",
            scrub: 1
        },
        z: 8,
        y: 2
    });
};

/* --- MOUSE TRACKING --- */
window.addEventListener('mousemove', (e) => {
    STATE.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    STATE.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
});

/* --- MAIN LOOP --- */
const animate = () => {
    requestAnimationFrame(animate);

    if (STATE.isLoaded) {
        STATE.target.x = STATE.mouse.x * 0.25;
        STATE.target.y = STATE.mouse.y * 0.2;

        const currentModel = STATE.models[STATE.currentGen];
        if (currentModel) {
            currentModel.rotation.y += (STATE.target.x - (currentModel.rotation.y % (Math.PI * 2))) * 0.05;
            currentModel.rotation.x += (STATE.target.y - currentModel.rotation.x) * 0.05;
            currentModel.position.y = Math.sin(Date.now() * 0.001) * 0.1;
            
            updateAppVisibility();
        }
    }

    renderer.render(scene, camera);
};

/* --- START --- */
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

initUI();
animate();
