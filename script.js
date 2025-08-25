
document.addEventListener("DOMContentLoaded", loadProfiles);
document.getElementById("addBtn").addEventListener("click", getProfile);

let profiles = JSON.parse(localStorage.getItem("profiles")) || [];

async function getProfile() {
  const username = document.getElementById("username").value.trim();
  if (!username) {
    alert("Please enter a username!");
    return;
  }

  if (profiles.find(p => p.login.toLowerCase() === username.toLowerCase())) {
    alert("Profile already added!");
    return;
  }

  try {
    const res = await fetch(`https://api.github.com/users/${username}`);
    if (!res.ok) throw new Error("User not found");

    const user = await res.json();
    profiles.push(user);
    saveProfiles();
    renderProfile(user);
    document.getElementById("username").value = "";
  } catch (error) {
    alert(error.message);
  }
}

function renderProfile(user) {
  const profilesDiv = document.getElementById("profiles");

  const card = document.createElement("div");
  card.className = "profile-card";

  card.innerHTML = `
    <img src="${user.avatar_url}" alt="${user.login}">
    <div>
      <h3>${user.name || user.login}</h3>
      <p>@${user.login}</p>
      <p>${user.bio || "No bio available"}</p>
      <p>Followers: ${user.followers} | Following: ${user.following}</p>
    </div>
    <button class="delete-btn">Delete</button>
  `;

  // Open GitHub profile on click
  card.addEventListener("click", (e) => {
    if (!e.target.classList.contains("delete-btn")) {
      window.open(user.html_url, "_blank");
    }
  });

  // Delete button
  card.querySelector(".delete-btn").addEventListener("click", (e) => {
    e.stopPropagation();
    profiles = profiles.filter(p => p.login !== user.login);
    saveProfiles();
    profilesDiv.removeChild(card);
  });

  profilesDiv.appendChild(card);
}

function saveProfiles() {
  localStorage.setItem("profiles", JSON.stringify(profiles));
}

function loadProfiles() {
  profiles.forEach(user => renderProfile(user));
}
