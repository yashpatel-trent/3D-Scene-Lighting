# 💡 3D Scene with Lighting and Textures

An interactive 3D scene made with **TypeScript** and **WebGL 2**. Three coloured lights move around a room with a crate, a brick tower and a marble pyramid. Click any object to select it, then move, rotate or scale it with the sliders.

### ▶️ [Try it in your browser](https://yashpatel-trent.github.io/3D-Scene-Lighting/)

Made for COIS-4480H Computer Graphics at Trent University (Fall 2026).

<img src="docs/scene.png" width="420" alt="The 3D scene: a wooden crate, a brick tower and a marble pyramid on a tiled floor, lit by red, green and blue lights">

## Features

- **Blinn-Phong lighting** with 3 coloured point lights that move around the scene
- **Textures** on every object: wood crate, bricks, marble and floor tiles
- **Specular map** on the crate, so some parts of it are shinier than others
- **Normal map** on the bricks, so they look bumpy instead of flat
- **Click to select**: picks the object under the mouse by drawing each object's ID into a hidden buffer
- **Move, rotate and scale** the selected object with sliders
- Checkboxes to turn the light movement, specular maps and normal maps on and off, so you can see what each one does

![Selecting the marble pyramid and editing it with the sliders](docs/select-and-edit.png)

## Run it yourself

```bash
npm install
npm run dev
```

Then open the link Vite prints (usually http://localhost:5173).

## Files

| Path | What it does |
|------|--------------|
| `src/main.ts` | Sets up WebGL, loads the textures and runs the draw loop |
| `src/scene.ts` | Builds the objects in the scene |
| `src/mesh.ts` | Cube, plane and pyramid shapes, with normals, tangents and texture coordinates |
| `src/material.ts` | Loads textures and holds each object's diffuse, specular and normal maps |
| `src/light.ts` | The 3 coloured lights |
| `src/camera.ts` | The camera |
| `src/picker.ts` | Clicking on objects to select them |
| `src/menu.ts` | The sliders and checkboxes |
| `src/shaders/` | Vertex and fragment shaders (Blinn-Phong lighting, normal mapping) |
| `src/textures/` | Texture images |

## Author

Yash Patel
