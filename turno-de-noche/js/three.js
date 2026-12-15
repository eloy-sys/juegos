// Carga Three.js (el motor 3D) y lo deja a mano para todos los demás archivos del juego
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
window.THREE = THREE;
window.GLTFLoader = GLTFLoader;
