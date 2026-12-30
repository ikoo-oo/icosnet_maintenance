export function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("user")) || null;
  } catch {
    return null;
  }
}

export function adminNavItems(active = false) {
  return getStoredUser()?.is_superuser
    ? [{ to: "/admindashboard", label: "Administration", active }]
    : [];
}

export function canBe(fonction) {
  const user = getStoredUser();
  if (!user) return false;
  return user[`can_be_${fonction}`] === true;
}
