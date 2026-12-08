import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:3000",
  withCredentials: true,
});

export async function registerUser({username, email, password}) {
    const response = await api.post("/api/auth/register", {username, email, password});
    return response.data;
}

export async function loginUser({username, email, password}) {
    const response = await api.post("/api/auth/login", {username, email, password});
    return response.data;
}

export async function getMe() {
    const response = await api.get("/api/auth/getme")
    return response.data
}

export async function logout() {
    const response = await api.get("/api/auth/logout")
    return response.data
}