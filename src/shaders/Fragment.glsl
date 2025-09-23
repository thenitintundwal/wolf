varying vec2 vUv;
uniform sampler2D iTexture;
uniform sampler2D iHeroImage;
uniform float iTime;
uniform vec2 iResolution;
uniform vec4 iMouse;
uniform vec2 iScale;
uniform vec2 iPosition;
uniform vec2 iHeroImageScale;
uniform vec2 iHeroImagePosition;


float sdCircle(vec2 p, float r){
  return length(p) - r * 1.0;
}


void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * iResolution.xy) / iResolution.y;
  vec2 mouse = (iMouse.xy - 0.5 * iResolution.xy) / iResolution.y;
  vec2 transformedUv = (vUv - 0.5) * iScale + 0.5 + iPosition;
  vec2 transformedHeroImageUv = (vUv - 0.5) * iHeroImageScale + 0.5 + iHeroImagePosition;

  vec3 logoTexture = texture2D(iTexture, transformedUv).rgb;
  float redLogo = logoTexture.r;
  float greenLogo = logoTexture.g;
  float blueLogo = logoTexture.b;

  vec3 heroImageTexture = texture2D(iHeroImage, transformedHeroImageUv).rgb;


  float visibleLogo = greenLogo;
  float blurredLogo = redLogo;

  float blurredCursor = smoothstep(90.0/iResolution.y, 0.0, sdCircle(uv - mouse, 0.01));
  
  float gooey = smoothstep(15.0 / iResolution.y, 0.0, 1.0 - blurredCursor + blurredLogo - 0.4);



  vec3 backgroundColor = vec3(0.0, 0.0, 0.0);
  vec3 effectColor = vec3(1.0, 1.0, 1.0);       
  vec3 blurredLogoColor = vec3(0.0, 0.0, 0.0); 
  vec3 visibleLogoColor = vec3(1.0, 1.0, 1.0);    


  vec3 baseColor = mix(backgroundColor, heroImageTexture, 0.8);
  

  vec3 col = baseColor + 
             effectColor * gooey + 
             blurredLogoColor * blurredLogo + 
             visibleLogoColor * visibleLogo;


  gl_FragColor = vec4(col, 1.0);
}


