const API_URL = "http://127.0.0.1:8000/api";

async function request(path, { method = "GET", body } = {}) {
  let response;

  try {
    response = await fetch(`${API_URL}/${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(localStorage.getItem("access_token")
          ? {
              Authorization: `Bearer ${localStorage.getItem("access_token")}`,
            }
          : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Impossible de contacter le serveur.");
  }

  const data = await response.json().catch(() => null);

  if (!response.ok || data === null) {
    const message = data
      ? Object.values(data).flat().join(" ")
      : `Réponse invalide du serveur (HTTP ${response.status}).`;

    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return data;
}

export const getSummary = () =>
  request("account/dashboard/admin/");

export const getUsers = (page = 1) =>
  request(`account/dashboard/user/?page=${page}`);

export const createUser = (user) =>
  request("account/dashboard/user/", {
    method: "POST",
    body: user,
  });

export const updateUser = (id, changes) =>
  request(`account/dashboard/user-detail/${id}/`, {
    method: "PATCH",
    body: changes,
  });
