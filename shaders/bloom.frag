#pragma header

#define PI 3.1415926535897932384626433832795
#define TWO_PI (PI*2.0)

#ifdef GL_ES
#define MAX_DIRECTIONS 8
#define MAX_QUALITY 4
#else
#define MAX_DIRECTIONS 32
#define MAX_QUALITY 16
#endif

uniform float brightness;
uniform float directions;
uniform int quality;
uniform float size;

void main(void) {
    vec2 uv = openfl_TextureCoordv.xy;
    vec4 color = flixel_texture2D(bitmap, uv);
    vec4 bloom = color;

    if (brightness == 1. && size == 0.) {
        gl_FragColor = color;
        return; // no need for all dat :D
    }

    float maxApply = 0.0;

    float dirCount = min(max(directions, 1.0), float(MAX_DIRECTIONS));
    float dirStep = TWO_PI / dirCount;
    int qualityCount = quality < 1 ? 1 : (quality > MAX_QUALITY ? MAX_QUALITY : quality);
    float qualityF = float(qualityCount);

    for (int di = 0; di < MAX_DIRECTIONS; di++) {
        float d = float(di) * dirStep;
        if (d >= TWO_PI) break;
        for (int qi = 1; qi <= MAX_QUALITY; qi++) {
            if (qi > qualityCount) break;
            float i = float(qi) / qualityF;
            float x_movement = (sin(d) * size * i) / openfl_TextureSize.y;
            float y_movement = (cos(d) * size * i) / openfl_TextureSize.x;
            bloom += flixel_texture2D(bitmap, uv + vec2(x_movement, y_movement));
            bloom *= mix(1.0, 1.0 - (i / qualityF), step(0.0, x_movement) + step(0.0, y_movement));

            maxApply += 1.0; // Increment by 1 for each direction
        }
    }

    float brightnessFactor = 1.0 - (1.0 / maxApply);
    bloom /= maxApply;

    float brightnessApply = brightness;
    if (brightness < 1.5)
        brightnessApply = mix(1.5, 0., abs(1.0-((brightness-1.0)*2.)));

    gl_FragColor = color + ((bloom * brightnessFactor) * brightnessApply);
    // if (uv.x > 0.5) gl_FragColor = vec4(brightnessApply, brightnessApply, brightnessApply, 1.0);
}