import axios from "axios";
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api" });
export const getFeed = () => api.get("/feed").then(r => r.data.profiles);
export const swipeProfile = (targetUserId, action) => api.post("/swipe", { targetUserId, action }).then(r => r.data);
export const getMatches = () => api.get("/matches").then(r => r.data.matches);
