// varying vec2 vUv;

// uniform float uTime;
// uniform vec2 uResolution;
// uniform vec2 uMouse;
// uniform sampler2D uTexture;

// float sdCircle( vec2 p, float r )
// {
//     return length(p) - r;
// }

// void main()
// {
//     // Scale and center the texture to maintain aspect ratio
//     vec2 aspectRatio = uResolution / min(uResolution.x, uResolution.y);
//     float textureScale = 0.1; // Adjust this to make texture bigger/smaller
    
//     // Apply aspect ratio correction and centering
//     vec2 centeredUV = (vUv - 0.5) * aspectRatio / textureScale + 0.5;
    
//     // Check if we're within the texture bounds
//     bool withinBounds = centeredUV.x >= 0.0 && centeredUV.x <= 1.0 && 
//                        centeredUV.y >= 0.0 && centeredUV.y <= 1.0;
    
//     // Convert mouse to texture coordinates (accounting for scaling and aspect ratio)
//     vec2 mouse = (uMouse + 1.0) * 0.5; // Convert from -1,1 to 0,1 range
//     mouse = (mouse - 0.5) * aspectRatio / textureScale + 0.5;
    
//     vec3 col = vec3(0.0);
//     float finalAlpha = 0.0;
    
//     if (withinBounds) {
//         // Sample the texture only if within bounds
//         vec4 textureSample = texture2D(uTexture, centeredUV);
    
//         float blurredLogo = textureSample.r;
//         float completeLogo = textureSample.g;
//         float logoAlpha = textureSample.b;
        
//         // Create cursor circle in texture space
//         vec2 cursorInTexture = mouse;
//         float cursorDistance = length(centeredUV - cursorInTexture);
//         float blurredCursor = smoothstep(0.12, 0.0, cursorDistance);
        
//         // Create gooey effect using the red channel (blurred logo)
//         float gooey = smoothstep(0.3, 0.0, 1.0 - blurredCursor + blurredLogo - 0.4);
        
//         // Combine the effects
//         col = vec3(gooey + completeLogo);
        
//         // Use blue channel as alpha
//         finalAlpha = logoAlpha;
//     }
    
//     gl_FragColor = vec4(col, finalAlpha);
// }



    uniform float uTime;
    uniform vec2 uResolution;
    uniform vec2 uMouse;
    uniform sampler2D uText;
    varying vec2 vUv;

    float sdCircle(vec2 p, float r) {
      return length(p)*2.0 - r;
    }

    void main() {
      // Normalize coordinates
      vec2 uv = (gl_FragCoord.xy - 0.5 * uResolution.xy) / uResolution.y;

      // Sample text alpha
      float textMask = texture2D(uText, vUv).r; // white text → 1.0, background → 0.0

      // Create wider black border by sampling more surrounding pixels
      float borderSize = 2.0 / min(uResolution.x, uResolution.y);
      float border = 0.0;
      for(float x = -2.0; x <= 2.0; x += 1.0) {
        for(float y = -2.0; y <= 2.0; y += 1.0) {
          vec2 offset = vec2(x, y) * borderSize;
          border = max(border, texture2D(uText, vUv + offset).r);
        }
      }
      border = border - textMask; // Remove the original text from border

      // Blurred text
      float blurredText = smoothstep(0.1, 0.0, textMask);

      // Cursor circle (smaller size)
      vec2 m = (uMouse - 0.5 * uResolution) / uResolution.y;
      float cursor = step(0.09, sdCircle(uv - m, 0.005));

    //   float visibleLogo = smoothstep(1.5/uResolution.y, 0.0, textMask);
      float bluredLogo = border;
    //   float blurredCursor = smoothstep(80.0/uResolution.y, 0.0, sdCircle(uv - m, 0.06));

      // Gooey blend
      float gooey = smoothstep(0.2, 0.0, blurredText + cursor + bluredLogo - 0.4);

      // Light gray cursor color
      vec3 cursorColor = vec3(0.6) * cursor;
      
      // Combine text (white) and effects - border invisible but present in alpha
      vec3 col = vec3(gooey + textMask) + cursorColor;

      
      
      // Alpha true for text, border, and cursor
      float alpha =  bluredLogo + cursor;
      gl_FragColor = vec4(col, alpha);
    }