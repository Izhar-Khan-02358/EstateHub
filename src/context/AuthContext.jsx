import { useEffect, useState } from "react";
import { apiRequest, TOKEN_STORAGE_KEY } from "../api/client";
import { AuthContext } from "./useAuth";

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY));
    const [authLoading, setAuthLoading] = useState(() => Boolean(localStorage.getItem(TOKEN_STORAGE_KEY)));

    useEffect(() => {
        if (!token) {
            return;
        }

        let isCancelled = false;

        apiRequest("/auth/me")
            .then((data) => {
                if (!isCancelled) {
                    setUser(data.user);
                }
            })
            .catch(() => {
                if (!isCancelled) {
                    localStorage.removeItem(TOKEN_STORAGE_KEY);
                    setToken(null);
                    setUser(null);
                }
            })
            .finally(() => {
                if (!isCancelled) {
                    setAuthLoading(false);
                }
            });

        return () => {
            isCancelled = true;
        };
    }, [token]);

    const login = async ({ email, password, role }) => {
        const data = await apiRequest("/auth/login", {
            method: "POST",
            body: JSON.stringify({ email, password, role })
        });

        localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
        setToken(data.token);
        setUser(data.user);
        setAuthLoading(false);
        return data.user;
    };

    const register = async ({ name, email, password, role, phone }) => {
        await apiRequest("/auth/register", {
            method: "POST",
            body: JSON.stringify({ name, email, password, role, phone })
        });

        return login({ email, password });
    };

    const logout = () => {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        setToken(null);
        setUser(null);
        setAuthLoading(false);
    };

    return (
        <AuthContext.Provider value={{ user, token, authLoading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
}
