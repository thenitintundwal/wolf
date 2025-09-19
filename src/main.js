import * as THREE from 'three';

// Load shaders
async function loadShader(url) {
  const response = await fetch(url);
  return await response.text();
}

// 1. Create canvas with text
function makeTextTexture(text) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  const canvasParent = document.getElementById('canvasParent');
  canvas.width = canvasParent.clientWidth;
  canvas.height = canvasParent.clientHeight;

  ctx.fillStyle = "black"; // background
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.font = "bold 80px Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "white"; // text color
  ctx.fillText(text, canvas.width / 2, canvas.height / 2);

  const tex = new THREE.Texture(canvas);
  tex.needsUpdate = true;
  return tex;
}


// Initialize the app
async function init() {
  const vertexShader = await loadShader('/src/shaders/vertex.glsl');
  const fragmentShader = await loadShader('/src/shaders/fragment.glsl');
  
  // Scene setup
  const scene = new THREE.Scene();

  // Camera setup
  const camera = new THREE.PerspectiveCamera(
    75, // Field of view
    window.innerWidth / window.innerHeight, // Aspect ratio
    0.1, // Near clipping plane
    1000 // Far clipping plane
  );

  // Get the canvas element from HTML
  const canvas = document.getElementById('canvas');
  const canvasParent = document.getElementById('canvasParent');

  // Renderer setup
  const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    antialias: true,
    alpha: true
  });

  if(canvasParent){
    renderer.setSize(canvasParent.clientWidth, canvasParent.clientHeight);
    camera.aspect = canvasParent.clientWidth / canvasParent.clientHeight;
    camera.updateProjectionMatrix();
  }else{
    renderer.setSize(window.innerWidth, window.innerHeight);
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;


  // Position the camera
  camera.position.z = 1;

  const uniforms = {
    uTime: { value: 0 },
    uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
    uMouse: { value: new THREE.Vector4(0, 0, 0, 0) }, // x, y, click state, unused
    uText: { value: makeTextTexture("Digital World") }
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    alpha: true,
    transparent: true
  });

  const plane = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 2), material);
  scene.add(plane);

  let mousePressed = false;
  
  window.addEventListener('mousemove', (e) => {
    uniforms.uMouse.value.set(e.clientX, window.innerHeight - e.clientY, mousePressed ? 1.0 : 0.0, 0.0);
  });
  
  window.addEventListener('mousedown', () => {
    mousePressed = true;
  });
  
  window.addEventListener('mouseup', () => {
    mousePressed = false;
  });

  // Animation loop
  function animate(t) {
    uniforms.uTime.value = t * 0.001;
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }

  // Handle window resize
  window.addEventListener('resize', () => {
    const width = canvasParent ? canvasParent.clientWidth : window.innerWidth;
    const height = canvasParent ? canvasParent.clientHeight : window.innerHeight;
    
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    uniforms.uResolution.value.set(width, height);
  });

  animate();
}

// Start the app
init();