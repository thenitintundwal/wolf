varying vec2 vUv;
uniform sampler2D uTexture;
uniform vec4 uMouse; // x, y, click state, unused
uniform vec2 uResolution;

float sdCircle(vec2 p, float r) {
  return length(p)*2.0 - r;
}

void main() {
    vec4 texColor = texture2D(uTexture, vUv);
    vec2 uv = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
    
    // Extract individual channels
    float redChannel = texColor.r;     // Blurred logo for sticky effect
    float greenChannel = texColor.g;   // Complete logo
    float blueChannel = texColor.b;    // Alpha mask for logo
    
    // Apply additional blur to red channel
    float blurredRed = 0.0;
    float blurSize = 0.01;
    for(float x = -2.0; x <= 2.0; x += 1.0) {
        for(float y = -2.0; y <= 2.0; y += 1.0) {
            vec2 offset = vec2(x, y) * blurSize;
            blurredRed += texture2D(uTexture, vUv + offset).r;
        }
    }
    redChannel = blurredRed / 25.0; // Average the samples (5x5 = 25 samples)
    
    // Debug: Check if texture is loading
    // If green channel is 0, try using red channel as fallback
    if (greenChannel < 0.01) {
        greenChannel = redChannel; // Fallback to red channel if green is empty
    }
    
    // Calculate mouse position in normalized coordinates
    vec2 mousePos = (uMouse.xy - 0.5 * uResolution) / uResolution.y;  
    vec2 pixelPos = uv;
    
    // SDF-based mouse distance calculation
    float sdmouse = length(pixelPos - mousePos);
    
    // Create sticky effect when mouse hovers (using red channel for blur)
    float stickyRadius = 0.3; // Larger radius for testing
    float stickyIntensity = smoothstep(stickyRadius, 0.0, sdmouse);
    
    // Show only green channel (complete logo) - red and blue channels invisible
    float logoIntensity = greenChannel;
    
    // Create white mouse cursor using custom sdCircle
    float cursorRadius = 0.02;
    float cursor = step(0.09, sdCircle(pixelPos - mousePos, cursorRadius));

    vec3 cursorColor = vec3(0.6) * cursor;
    
    // Ensure green channel is always visible (debug)
    float alpha = max(greenChannel, 0.1); // Always show something if green channel exists
    
    // Black background with green channel + white cursor
    vec3 blackBackground = vec3(0.0);
    vec3 finalColor = blackBackground + vec3(logoIntensity + cursor);
    
    gl_FragColor = vec4(finalColor, alpha); 
}
