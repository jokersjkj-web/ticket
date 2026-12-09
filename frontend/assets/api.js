const TOKEN_KEY = "ticket_invoice_satoken";

export function getToken() {
    return localStorage.getItem(TOKEN_KEY) || "";
}

export function setToken(token) {
    if (token) {
        localStorage.setItem(TOKEN_KEY, token);
    } else {
        localStorage.removeItem(TOKEN_KEY);
    }
}

async function request(path, options = {}) {
    const isFormData = options.body instanceof FormData;
    const headers = {
        ...(isFormData ? {} : { "Content-Type": "application/json" }),
        ...(options.headers || {})
    };
    const token = getToken();
    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const res = await fetch(path, { ...options, headers });
    const text = await res.text();
    let payload;
    try {
        payload = text ? JSON.parse(text) : { code: res.ok ? 0 : res.status, message: res.statusText };
    } catch {
        payload = { code: res.status, message: "响应解析失败" };
    }

    if (res.status === 401 || payload.code === 401) {
        setToken("");
        window.dispatchEvent(new CustomEvent("auth:expired"));
        throw new Error(payload.message || "登录已失效，请重新登录");
    }

    if (!res.ok || payload.code !== 0) {
        throw new Error(payload.message || "请求失败");
    }

    return payload.data;
}

export const api = {
    register(body) {
        return request("/api/auth/register", { method: "POST", body: JSON.stringify(body) });
    },
    login(body) {
        return request("/api/auth/login", { method: "POST", body: JSON.stringify(body) });
    },
    logout() {
        return request("/api/auth/logout", { method: "POST" });
    },
    me() {
        return request("/api/auth/me");
    },
    updateProfile(body) {
        return request("/api/auth/profile", { method: "PUT", body: JSON.stringify(body) });
    },
    changePassword(body) {
        return request("/api/auth/password", { method: "PUT", body: JSON.stringify(body) });
    },
    listInvoices(params = {}) {
        const search = new URLSearchParams();
        if (params.keyword) search.set("keyword", params.keyword);
        if (params.usageStatus) search.set("usageStatus", params.usageStatus);
        const query = search.toString();
        return request(`/api/invoices${query ? "?" + query : ""}`);
    },
    createInvoice(body) {
        return request("/api/invoices", { method: "POST", body: JSON.stringify(body) });
    },
    updateInvoice(id, body) {
        return request(`/api/invoices/${id}`, { method: "PUT", body: JSON.stringify(body) });
    },
    useInvoice(id, body) {
        return request(`/api/invoices/${id}/use`, { method: "POST", body: JSON.stringify(body) });
    },
    quickMarkUsage(id, body) {
        return request(`/api/invoices/${id}/usage`, { method: "PATCH", body: JSON.stringify(body) });
    },
    listUsageLogs(id) {
        return request(`/api/invoices/${id}/usage-logs`);
    },
    revertUsageLog(id, logId) {
        return request(`/api/invoices/${id}/usage-logs/${logId}`, { method: "DELETE" });
    },
    uploadInvoiceImage(id, file) {
        const formData = new FormData();
        formData.append("file", file, file.name || "invoice.jpg");
        return request(`/api/invoices/${id}/image`, { method: "POST", body: formData });
    },
    deleteInvoiceImage(id) {
        return request(`/api/invoices/${id}/image`, { method: "DELETE" });
    },
    async fetchInvoiceImageBlob(id) {
        const headers = {};
        const token = getToken();
        if (token) {
            headers.Authorization = `Bearer ${token}`;
        }
        const res = await fetch(`/api/invoices/${id}/image`, { headers });
        if (res.status === 401) {
            setToken("");
            window.dispatchEvent(new CustomEvent("auth:expired"));
            throw new Error("登录已失效，请重新登录");
        }
        if (!res.ok) {
            throw new Error("加载发票图片失败");
        }
        return res.blob();
    },
    deleteInvoice(id) {
        return request(`/api/invoices/${id}`, { method: "DELETE" });
    },
    loadGameSave(gameCode = "pixel-rpg") {
        return request(`/api/game/save?gameCode=${encodeURIComponent(gameCode)}`);
    },
    saveGameSave(gameCode, saveData) {
        return request("/api/game/save", {
            method: "PUT",
            body: JSON.stringify({ gameCode, saveData })
        });
    },
    deleteGameSave(gameCode = "pixel-rpg") {
        return request(`/api/game/save?gameCode=${encodeURIComponent(gameCode)}`, { method: "DELETE" });
    }
};
