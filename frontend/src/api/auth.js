const API_URL = "http://127.0.0.1:8000/api";

export async function loginUser(username, password) {
  const response = await fetch(`${API_URL}/token/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json",
    },
    body: JSON.stringify({ username, password }),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok || !data) {
    const error = new Error(
      data?.detail || `Erreur de connexion (HTTP ${response.status}).`
    );
    error.data = data;
    throw error;
  }

  localStorage.setItem("access_token", data.access);
  localStorage.setItem("refresh_token", data.refresh);
  localStorage.setItem("user", JSON.stringify(data.user));

  return data;
}

export async function changePassword(currentPassword, newPassword) {
  const token = localStorage.getItem("access_token");

  if (!token) {
    throw new Error("Session expirée. Veuillez vous reconnecter.");
  }

  const response = await fetch(
    `${API_URL}/account/user/change-password/`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        current_password: currentPassword,
        new_password: newPassword,
      }),
    }
  );

  const data = await response.json().catch(() => null);

  if (!response.ok || !data) {
    const message =
      data?.detail ||
      data?.current_password?.[0] ||
      data?.new_password?.[0] ||
      "Impossible de modifier le mot de passe.";

    throw new Error(
      typeof message === "string" ? message : JSON.stringify(message)
    );
  }

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  user.must_change_password = false;
  localStorage.setItem("user", JSON.stringify(user));

  return data;
}
