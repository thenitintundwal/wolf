import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
// import { OrbitControls } from 'three-stdlib';

// Register ScrollTrigger plugin
gsap.registerPlugin(ScrollTrigger);

// Load shaders
async function loadShader(url) {
  const response = await fetch(url);
  return await response.text();
}

// Initialize the app
async function init() {

  const vertexShader = await loadShader('/src/shaders/vertex.glsl');
  const fragmentShader = await loadShader('/src/shaders/fragment.glsl');
  
  // Scene setup
  const scene = new THREE.Scene();
  const cameraPosition = 110;
  // const fov = 2 * Math.atan(window.innerHeight / 2 / cameraPosition.z) * (180 / Math.PI);

  // Camera setup
  const camera = new THREE.PerspectiveCamera(
    150, // Field of view
    window.innerWidth / window.innerHeight, // Aspect ratio
    0.1, // Near clipping plane
    10000 // Far clipping plane
  );

  // Position the camera
  camera.position.z = cameraPosition;

  // Get the canvas element from HTML
  const canvas = document.getElementById('canvas');
  const canvasWidth = window.innerWidth
  const canvasHeight = window.innerHeight



  // Renderer setup
  const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    antialias: true,
    alpha: true
  });



  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));


  // Setup orbit controls
  // const controls = new OrbitControls(camera, renderer.domElement);
  // controls.enableDamping = true;
  // controls.dampingFactor = 0.05; 

  const planeWidth = canvasWidth;
  const planeHeight = canvasHeight;

   // Load texture
   const textureLoader = new THREE.TextureLoader();
   const logo = textureLoader.load('/tagline.png');
   const heroImage = textureLoader.load('/hero_image.jpg');

  const uniforms = {
    iTime: { value: 0.0 },
    iResolution: { value: new THREE.Vector2(canvasWidth, canvasHeight) },
    iMouse: { value: new THREE.Vector4(0.0, 0.0, 0.0, 0.0) }, // x, y, click state, unused
    iTexture: { value: logo },
    iScale: {value: new THREE.Vector2(1.0, 2.0)},
    iPosition: {value: new THREE.Vector2(0.0, 0.5)},
    iHeroImage: { value: heroImage },
    iHeroImageScale: {value: new THREE.Vector2(1.0, 1.0)},
    iHeroImagePosition: {value: new THREE.Vector2(0.0, 0.0)}

  };

  const geometry = new THREE.PlaneGeometry(planeWidth, planeHeight);

  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
  });

  const plane = new THREE.Mesh(geometry, material);
  scene.add(plane);

  

  window.addEventListener('mousemove', (e) => {
    uniforms.iMouse.value.x = e.clientX;
    uniforms.iMouse.value.y = window.innerHeight - e.clientY;
  })

  window.addEventListener('mousedown', (e) => {
    uniforms.iMouse.value.z = e.clientX;
    uniforms.iMouse.value.w = window.innerWidth - e.clientY;
  })

  // Animation loop
  function animate(t) {
    uniforms.iTime.value = t * 0.001;
    // controls.update(); // Update orbit controls
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }

  // Handle window resize
  window.addEventListener('resize', () => {
    const width =  window.innerWidth;
    const height =  window.innerHeight;
    
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    uniforms.iResolution.value.set(width, height);
  });

  animate();
}

init();

// Setup word-by-word text reveal animation on scroll
function setupWordReveal() {
  const aboutText = document.querySelector('.aboutText');
  const textContent = "Lorem ipsum dolor sit amet consectetur adipisicing elit. Voluptates delectus eum eaque molestiae atque soluta laboriosam modi nulla. Debitis, quidem iusto quaerat temporibus deserunt aut, quia nemo eaque ullam fuga repudiandae qui possimus corporis tenetur odit, laborum ipsa repellat magni id omnis voluptates harum. Perferendis autem commodi, veniam sit facere earum rem voluptates, itaque id nihil quis doloribus repellat nulla enim officiis amet, delectus consequuntur.";
  
  // Split text into words and wrap each word in a span
  const words = textContent.split(' ');
  words.forEach((word, index) => {
    const span = document.createElement('span');
    span.textContent = word + ' ';
    span.classList.add('word');
    span.style.opacity = '0';
    span.style.display = 'inline-block';
    aboutText.appendChild(span);
  });
  
  // Set initial state for all words
  gsap.set('.word', { opacity: 0, y: 20 });
}

// Initialize word reveal setup
setupWordReveal();

ScrollTrigger.create({
  trigger: '.aboutSeaction',
  start: 'top 20%',
  end: 'bottom 5%',
  // markers: true,
  onEnter: () => {
    gsap.to('.word', {
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: 'power2.out',
      stagger: 0.05 // Reveal each word with 0.05s delay
    });
  },
  onLeave: () => {
    gsap.to('.word', {
      opacity: 0,
      y: -20,
      duration: 0.5,
      ease: 'power2.in',
      stagger: 0.02
    });
  },
  onEnterBack: () => {
    gsap.to('.word', {
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: 'power2.out',
      stagger: 0.05
    });
  },
  onLeaveBack: () => {
    gsap.to('.word', {
      opacity: 0,
      y: 20,
      duration: 0.5,
      ease: 'power2.in',
      stagger: 0.02
    });
  }
});