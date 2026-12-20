#version 300 es

// COIS-4480H Assignment 3
// Yash Patel (Student ID: 0760718)
//
// Vertex shader for every textured, lit object. Lighting is done per-fragment, so this
// shader only moves things into world space and passes them along.

// Must match the vertex layout in mesh.ts (11 floats per vertex).
layout(location = 0) in vec3 aPosition;
layout(location = 1) in vec2 aTexCoord;
layout(location = 2) in vec3 aNormal;
layout(location = 3) in vec3 aTangent;   // direction of +u on the surface, needed for normal mapping

uniform mat4 uModel;
uniform mat4 uView;
uniform mat4 uProjection;
uniform mat3 uNormalMatrix;   // inverse-transpose of the model matrix (keeps normals correct when scaled)

out vec3 vWorldPosition;
out vec2 vTexCoord;
out vec3 vNormal;
out vec3 vTangent;

void main() {
    vec4 worldPosition = uModel * vec4(aPosition, 1.0);

    vWorldPosition = worldPosition.xyz;
    vTexCoord = aTexCoord;
    vNormal = uNormalMatrix * aNormal;

    // Tangents lie *along* the surface, so they are transformed by the normal model matrix
    // (not the inverse-transpose like normals are).
    vTangent = mat3(uModel) * aTangent;

    gl_Position = uProjection * uView * worldPosition;
}
