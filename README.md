# WebGPU Particles: GPU vs. CPU Simulation

This project demonstrates a particle simulation running on both the CPU (JavaScript) and the GPU (WebGPU), highlighting the performance benefits of offloading computation to the GPU. It's designed to be a learning resource for frontend engineers transitioning into WebGPU.

## Features

- **GPU Compute**: Particle physics simulation executed entirely on the GPU using WebGPU compute shaders.
- **CPU Fallback**: Option to run the same particle physics on the CPU using JavaScript for comparison.
- **Interactive UI**: Controls for toggling between GPU/CPU, adjusting particle count, and simulation iterations.
- **FPS Counter**: Real-time frames per second display.
- **Responsive Canvas**: The simulation canvas automatically resizes to fit the display.

## Technologies Used

- **WebGPU**: The next-generation web graphics API for high-performance 3D graphics and compute.
- **WGSL (WebGPU Shading Language)**: The shading language used for writing GPU shaders.
- **TypeScript**: For type-safe JavaScript development.
- **Vite**: A fast development server and build tool.

## Getting Started

### Prerequisites

- A modern web browser with WebGPU support (e.g., Chrome Canary, Chrome, Edge).
- Node.js (LTS recommended) and npm installed.

### Installation

1.  **Clone the repository:**
    ```bash
    git clone [YOUR_REPOSITORY_URL]
    cd webgpu-particles
    ```
2.  **Install dependencies:**
    ```bash
    npm install
    ```

### Running Locally

To run the development server:

```bash
npm run dev
```

Open your browser to the address provided by Vite (usually `http://localhost:5173`).

## Deployment

This project can be easily deployed to platforms like Vercel.

### Deploying to Vercel

1.  **Install Vercel CLI (if you haven't already):**
    ```bash
    npm i -g vercel@latest
    ```
2.  **Deploy from the project root:**
    ```bash
    vercel --yes .
    ```
    Follow the prompts to link your project to a Vercel account/scope.

## Project Structure

- `index.html`: Main HTML file.
- `src/main.ts`: Application entry point, WebGPU initialization, UI logic, and main animation loop.
- `src/gpu/`: Contains WebGPU-specific logic.
  - `webgpu.ts`: WebGPU device and context setup.
  - `pipeline.ts`: WebGPU compute and render pipeline creation.
  - `fps.ts`: FPS calculation utility.
- `src/cpu/`: Contains CPU-specific logic.
  - `updates.ts`: CPU-based particle physics simulation.
- `src/shaders/`: WGSL shader files.
  - `particles.update.wgsl`: Compute shader for particle updates.
  - `particles.render.wgsl`: Vertex and fragment shaders for particle rendering.

## Learning WebGPU

For a detailed explanation of how this project is built and key WebGPU concepts for frontend engineers, refer to `explanation.md`.
