varying vec2 vUv;

uniform sampler2D iTexture;
uniform float iTime;
uniform vec2 iResolution;
uniform vec4 iMouse;


float sdCircle(vec2 p, float r){
  return length(p) - r * 1.0;
}


void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * iResolution.xy) / iResolution.y;

  vec2 mouse = (iMouse.xy - 0.5 * iResolution.xy) / iResolution.y;

  float redLogo = texture2D(iTexture, vUv).r;
  float greenLogo = texture2D(iTexture, vUv).g;
  float blueLogo = texture2D(iTexture, vUv).b;
  
  vec4 logo = texture2D(iTexture, vUv);

  float visibleLogo = greenLogo;
  float blurredLogo = redLogo;
  // float visibleLogo = smoothstep(1.5/iResolution.y, 0.0, logo);
  // float blurredLogo = smoothstep(60.0/iResolution.y, 0.0, logo);
  float blurredCursor = smoothstep(80.0/iResolution.y, 0.0, sdCircle(uv - mouse, 0.01));
  
  float gooey = smoothstep(80.0 / iResolution.y, 0.0, 1.0 - blurredCursor + blurredLogo - 0.4);


  vec3 col = vec3(gooey + visibleLogo);
  // vec3 col = vec3(max(gooey, visibleLogo));

  gl_FragColor = vec4(col, 1.0);
}


