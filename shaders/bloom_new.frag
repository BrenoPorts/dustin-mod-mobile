#pragma header

#define PI 3.1415926535897932384626433832795
#define TWO_PI (PI * 2.0)

#ifdef GL_ES
#define MAX_DIRECTIONS 8
#define MAX_QUALITY 4
#else
#define MAX_DIRECTIONS 32
#define MAX_QUALITY 16
#endif

uniform float brightness;
uniform float threshold;
uniform float directions;
uniform int quality;
uniform float size;

void main(void) {
    vec2 uv = openfl_TextureCoordv.xy;
    vec4 color = flixel_texture2D(bitmap, uv);
    
    if (brightness <= 0.0 || size <= 0.0) {
        gl_FragColor = color;
        return;
    }

    vec4 bloom = vec4(0.0);
    float weightSum = 0.0;

    vec4 highlight = max(color - threshold, 0.0);

    float dirCount = min(max(directions, 1.0), float(MAX_DIRECTIONS));
    float dirStep = TWO_PI / dirCount;
    int qualityCount = quality < 1 ? 1 : (quality > MAX_QUALITY ? MAX_QUALITY : quality);
    float qualityF = float(qualityCount);

    for (int di = 0; di < MAX_DIRECTIONS; di++) {
        float d = float(di) * dirStep;
        if (d >= TWO_PI) break;
        for (int qi = 1; qi <= MAX_QUALITY; qi++) {
            if (qi > qualityCount) break;
            float i = float(qi);
            float offset = (i / qualityF) * size;
            float x_offset = (sin(d) * offset) / openfl_TextureSize.y;
            float y_offset = (cos(d) * offset) / openfl_TextureSize.x;
            vec2 sampleUV = clamp(uv + vec2(x_offset, y_offset), vec2(0.0), vec2(1.0));

            // Sample only the highlight areas
            vec4 sampleColor = max(flixel_texture2D(bitmap, sampleUV) - threshold, 0.0);
            float weight = exp(-2.0 * (i / qualityF)); // Smooth falloff
            bloom += sampleColor * weight;
            weightSum += weight;
        }
    }

    if (weightSum > 0.0) {
        bloom /= weightSum;
    }

    gl_FragColor = color + (bloom * brightness);
}