import { io } from "socket.io-client";

// This checks for your Vercel production URL, falling back to localhost for development
//const SOCKET_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const SOCKET_URL = "https://resto-p2wav1vh4-nicarl257s-projects.vercel.app";
const socket = io(SOCKET_URL, {
  transports: ["websocket", "polling"],
  autoConnect: true
});

export default socket;