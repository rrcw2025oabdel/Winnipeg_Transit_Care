const API_URL = import.meta.env.VITE_API_URL;

function authHeaders(token: string) {
    return { Authorization: `Bearer ${token}` };
}

export const favouriteService = {
    async getAll(token: string): Promise<number[]> {
        const res = await fetch(`${API_URL}/favourites`, {
      headers: authHeaders(token),
        });
        if (!res.ok) throw new Error("Unable to load favourites.");
        return res.json();
    },

    async add(routeId: number, token: string): Promise<void> {
        const res = await fetch(`${API_URL}/favourites/${routeId}`, {
            method: "POST",
            headers: authHeaders(token),
        });
        if(!res.ok) throw new Error("Uneable to add favourite");
        },
        async remove(routeId: number, token: string): Promise<void> {
            const res = await fetch(`${API_URL}/favourites/${routeId}`, {
                method: "DELETE",
                headers: authHeaders(token),
            });
            if (!res.ok) throw new Error("Unable to remove favourite");
        },
    };