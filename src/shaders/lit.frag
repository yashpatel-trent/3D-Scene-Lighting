#version 300 es

// COIS-4480H Assignment 3
// Yash Patel (Student ID: 0760718)
//
// Blinn-Phong shading with several coloured point lights at once.
// Colour comes from a diffuse texture map. Objects can also use:
//   - a specular map (how shiny each texel is), and
//   - a normal map   (per-texel surface normals in tangent space).

precision highp float;

// Must match NUM_LIGHTS in main.ts.
#define NUM_LIGHTS 3

// One struct per light. The CPU side fills these in with a loop (see Light.applyTo in light.ts).
struct Light {
    vec3 position;   // world space
    vec3 color;
};

uniform Light uLights[NUM_LIGHTS];

uniform vec3 uCameraPosition;

// Texture maps (each one is on its own texture unit; see Material.bind in material.ts).
uniform sampler2D uDiffuseMap;
uniform sampler2D uSpecularMap;
uniform sampler2D uNormalMap;

uniform bool uUseSpecularMap;
uniform bool uUseNormalMap;

uniform float uShininess;
uniform float uAmbientStrength;   // how much of each light's colour becomes ambient light
uniform float uDefaultSpecular;   // specular strength when there's no specular map
uniform vec3 uHighlight;          // added on top of the selected object so you can see what's picked

in vec3 vWorldPosition;
in vec2 vTexCoord;
in vec3 vNormal;
in vec3 vTangent;

out vec4 fColor;

// Works out the surface normal for this fragment, either from the mesh or from the normal map.
vec3 getNormal() {
    vec3 N = normalize(vNormal);

    if (!uUseNormalMap) {
        return N;
    }

    // Build the TBN matrix to go from tangent space -> world space.
    // Gram-Schmidt makes sure T is exactly perpendicular to N after interpolation.
    vec3 T = normalize(vTangent - dot(vTangent, N) * N);
    vec3 B = cross(N, T);
    mat3 TBN = mat3(T, B, N);

    // Texture stores [-1, 1] as [0, 1], so undo that.
    vec3 mapNormal = texture(uNormalMap, vTexCoord).rgb * 2.0 - 1.0;
    return normalize(TBN * mapNormal);
}

void main() {
    // The same sampled colour is used for both the ambient and diffuse material colour.
    vec3 baseColor = texture(uDiffuseMap, vTexCoord).rgb;

    // Specular colour is white, scaled by the specular map (or a constant).
    float specularStrength = uUseSpecularMap
        ? texture(uSpecularMap, vTexCoord).r
        : uDefaultSpecular;

    vec3 N = getNormal();
    vec3 V = normalize(uCameraPosition - vWorldPosition);

    vec3 result = vec3(0.0);

    // Add up the contribution of every light.
    for (int i = 0; i < NUM_LIGHTS; i++) {
        vec3 toLight = uLights[i].position - vWorldPosition;
        float d = length(toLight);
        vec3 L = toLight / d;
        vec3 H = normalize(L + V);   // Blinn's halfway vector

        // 1 / (a + b*d + c*d^2) distance attenuation (from the lighting lecture)
        float attenuation = 1.0 / (1.0 + 0.045 * d + 0.0075 * d * d);

        vec3 lightColor = uLights[i].color;

        vec3 ambient = uAmbientStrength * lightColor * baseColor;

        float NdotL = max(dot(N, L), 0.0);
        vec3 diffuse = NdotL * lightColor * baseColor;

        // Only add a highlight if the light is actually in front of the surface.
        float spec = NdotL > 0.0 ? pow(max(dot(N, H), 0.0), uShininess) : 0.0;
        vec3 specular = spec * specularStrength * lightColor;

        result += ambient + attenuation * (diffuse + specular);
    }

    fColor = vec4(result + uHighlight, 1.0);
}
