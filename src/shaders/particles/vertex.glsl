uniform vec2 uResolution;
uniform sampler2D uPictureTexture;
uniform float uTime;

varying vec3 vColor;

void main()
{
    // Final position
    vec4 modelPosition = modelMatrix * vec4(position, 1.0);
    vec4 viewPosition = viewMatrix * modelPosition;
    vec4 projectedPosition = projectionMatrix * viewPosition;
    gl_Position = projectedPosition;

    // Picture
    float pictureIntensity = texture(uPictureTexture, uv).r;

    float offset = pictureIntensity * 20.0;

    float pulse = sin(uTime * 3.0 + offset) * 0.2 + 1.0;

    float size = mix(0.035, 0.5, pictureIntensity);

    // Point size
    gl_PointSize = size * uResolution.y * pulse;
    gl_PointSize *= (1.0 / - viewPosition.z);

    vColor = color;
}