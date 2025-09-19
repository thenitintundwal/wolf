varying vec2 vUv;
uniform sampler2D uTexture;
uniform vec4 uMouse; // x, y, click state, unused
uniform vec2 uResolution;

void main() {
    vec4 texColor = texture2D(uTexture, vUv);
    
    // Extract individual channels
    float redChannel = texColor.r;     // Blurred logo for sticky effect
    float greenChannel = texColor.g;   // Complete logo
    float blueChannel = texColor.b;    // Alpha mask for logo
    
    // Calculate mouse position in normalized coordinates (0-1 range)
    vec2 mousePos = uMouse.xy / uResolution.xy;
    vec2 pixelPos = vUv;
    
    // SDF-based mouse distance calculation
    float sdmouse = length(pixelPos - mousePos);
    
    // Create sticky effect when mouse hovers (using red channel for blur)
    float stickyRadius = 0.3; // Larger radius for testing
    float stickyIntensity = smoothstep(stickyRadius, 0.0, sdmouse);
    
    // Show only green channel (complete logo)
    float logoIntensity = greenChannel;
    
    // Create white mouse cursor
    float cursorRadius = 0.02;
    float cursorDistance = length(pixelPos - mousePos);
    float cursor = smoothstep(cursorRadius, cursorRadius * 0.8, cursorDistance);
    
    // Use blue channel as alpha mask, include cursor in alpha
    float alpha = max(blueChannel, cursor);
    
    // Final color: logo + white cursor
    vec3 finalColor = vec3(logoIntensity + cursor);
    
    gl_FragColor = vec4(finalColor, alpha); 
}