import * as THREE from 'three';

// Load shaders
async function loadShader(url) {
  const response = await fetch(url);
  return await response.text();
}

// 1. Create canvas with text
// function makeTextTexture(text) {
//   const canvas = document.createElement("canvas");
//   const ctx = canvas.getContext("2d");
//   const canvasParent = document.getElementById('canvasParent');
//   canvas.width = canvasParent.clientWidth;
//   canvas.height = canvasParent.clientHeight;

//   ctx.fillStyle = "black"; // background
//   ctx.fillRect(0, 0, canvas.width, canvas.height);

//   ctx.font = "bold 80px Arial";
//   ctx.textAlign = "center";
//   ctx.textBaseline = "middle";
//   ctx.fillStyle = "white"; // text color
//   ctx.fillText(text, canvas.width / 2, canvas.height / 2);

//   const tex = new THREE.Texture(canvas);
//   tex.needsUpdate = true;
//   return tex;
// }

// Initialize the app
async function init() {
  // Load texture
  const texture = new THREE.TextureLoader().load('/tagline.png');
  texture.needsUpdate = true;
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
  camera.position.z = 5;

  const canvasWidth = canvasParent ? canvasParent.clientWidth : window.innerWidth;
  const canvasHeight = canvasParent ? canvasParent.clientHeight : window.innerHeight;
  
  const uniforms = {
    iTime: { value: 0.0 },
    iResolution: { value: new THREE.Vector2(canvasWidth, canvasHeight) },
    iMouse: { value: new THREE.Vector4(0.0, 0.0, 0.0, 0.5) }, // x, y, click state, unused
    iTexture: { value: texture }
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
  });

  const plane = new THREE.Mesh(new THREE.PlaneGeometry(7, 1.6), material);
  scene.add(plane);

  window.addEventListener('mousemove', (e) => {
    uniforms.iMouse.value.x = e.clientX;
    uniforms.iMouse.value.y =window.innerHeight - e.clientY;
  })

  window.addEventListener('mousedown', (e) => {
    uniforms.iMouse.value.z = e.clientX;
    uniforms.iMouse.value.w = window.innerHeight - e.clientY;
  })

  // Raycaster setup
  // const raycaster = new THREE.Raycaster();
  // const mouse = new THREE.Vector2();
  // let mousePressed = false;
  
  // window.addEventListener('mousemove', (e) => {
  //   const rect = canvas.getBoundingClientRect();
    
  //   // Convert mouse position to normalized device coordinates (-1 to +1)
  //   mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  //   mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    
  //   // Update raycaster
  //   raycaster.setFromCamera(mouse, camera);
    
  //   // Check for intersections with the plane
  //   const intersects = raycaster.intersectObject(plane);
    
  //   if (intersects.length > 0) {
  //     // Get UV coordinates from intersection
  //     const uv = intersects[0].uv;
  //     // Convert UV to pixel coordinates for shader
  //     const pixelX = uv.x * rect.width;
  //     const pixelY = uv.y * rect.height; // Flipped Y direction
  //     uniforms.uMouse.value.set(pixelX, pixelY, mousePressed ? 1.0 : 0.0, 0.0);
  //   }
  // });
  
  // window.addEventListener('mousedown', () => {
  //   mousePressed = true;
  // });
  
  // window.addEventListener('mouseup', () => {
  //   mousePressed = false;
  // });

  // Animation loop
  function animate(t) {
    uniforms.iTime.value = t * 0.001;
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
    uniforms.iResolution.value.set(width, height);
  });

  animate();
}

// Start the app
init();