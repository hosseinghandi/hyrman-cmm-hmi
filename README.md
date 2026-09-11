# HYRMAN CMM HMI

## Installation

### 1. Clone the repository

Open PowerShell and run:

    git clone https://github.com/hosseinghandi/hyrman-cmm-hmi.git
    cd hyrman-cmm-hmi

### 2. Install the main dependencies

Install the project dependencies:

    npm install

### 3. Install backend runtime dependencies

The backend is written in TypeScript and is compiled to JavaScript during the build.

Install the runtime packages required by the compiled backend:

    npm install --prefix backend-runtime express cors ads-client ws

This creates the required backend runtime environment:

    backend-runtime/
    ├── node_modules/
    ├── package.json
    └── package-lock.json

You do not need to manually create the backend JavaScript files.

### 4. Build the project

Run:

    npm run build

This builds the frontend and compiles the backend.

The build automatically creates:

    dist/
    backend-dist/

The backend TypeScript:

    backend/server.ts

is compiled to:

    backend-dist/server.js

### 5. Run the Electron application

Start the Windows Electron application:

    npm run electron

Electron will automatically:

- Start the Node.js backend
- Wait for the backend to become available
- Open the HMI window

You do not need to run `npm run backend` separately when using Electron.

### 6. Create the Windows installer

To create the Windows installer:

    npm run electron:build

The installer will be generated inside:

    release/

The generated file will be similar to:

    HYRMAN CMM HMI Setup 0.0.0.exe

Run the installer to install the HMI on Windows.

### 7. Run the installed application

After installation, start:

    HYRMAN CMM HMI

The installed Electron application automatically starts the backend and opens the HMI.

No additional Node.js commands are required after installation.

---

## Development Mode

If you want to develop and test the HMI in a browser, use two terminals.

### Terminal 1 — Backend

Run:

    npm run backend

The backend will run on:

    http://localhost:3001

Keep this terminal running.

### Terminal 2 — Frontend

Open another terminal in the project directory and run:

    npm run dev

Vite will provide a development URL, normally:

    http://localhost:5173

Open this address in your browser.

---

## PLC Configuration

The HMI communicates with a Beckhoff PLC using ADS.

The PLC connection requires:

- Target AMS Net ID
- Target ADS Port
- Router Address
- Router TCP Port
- Local AMS Net ID
- Local ADS Port

The values depend on the TwinCAT and network configuration of the machine.

The computer running the HMI must be able to communicate with the Beckhoff PLC.

---

## Important Notes

- Node.js is required for development and building the application.
- The `backend-runtime` directory contains the runtime dependencies required by the packaged backend.
- `backend-dist` is generated automatically by the build process.
- `dist` is generated automatically by Vite.
- `release` is generated automatically by Electron Builder.
- The installed Electron application starts the backend automatically.
- A Beckhoff PLC with the correct ADS configuration is required for actual machine communication.
- Do not commit `node_modules`, `dist`, `backend-dist`, or `release` to Git.

---

## Quick Setup

For a new developer, the complete setup is:

    git clone https://github.com/hosseinghandi/hyrman-cmm-hmi.git
    cd hyrman-cmm-hmi
    npm install
    npm install --prefix backend-runtime express cors ads-client ws
    npm run build
    npm run electron

To create the Windows installer:

    npm run electron:build

The installer will be available in:

    release/
