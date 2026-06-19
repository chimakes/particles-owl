varying vec3 vColor;

void main()
{
    vec2 uv = gl_PointCoord;
    float distanceToCenter = length(uv - vec2(0.5));

    float strength = 1.0 - smoothstep(0.0, 0.5, distanceToCenter);
    float alpha = 0.8;

    gl_FragColor = vec4(vColor * 0.9, strength * alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
}