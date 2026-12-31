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

//Gestions des utilisateurs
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

//gestion des Equipments

export const getTypes = () => request("equipment/types/");

export const saveType = (id, data) =>
  request(id ? `equipment/types/${id}/` : "equipment/types/", {
    method: id ? "PATCH" : "POST",
    body: data,
  });

export const getEquipments = ({ page, search, archives }) =>
  request(
    `equipment/?page=${page}&search=${encodeURIComponent(search)}${archives ? "&archives=1" : ""}`
  );

export const saveEquipment = (id, data) =>
  request(id ? `equipment/${id}/` : "equipment/", {
    method: id ? "PATCH" : "POST",
    body: data,
  });

export const archiveEquipment = (id, confirmer = false) =>
  request(`equipment/${id}/archiver/`, { method: "POST", body: { confirmer } });

