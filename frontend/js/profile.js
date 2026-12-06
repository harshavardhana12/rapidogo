document.addEventListener("rg:authed", async ({ detail }) => {
  const f = $("#profileForm"), uid = detail.session.user.id;
  let profile = null;
  const fill = p => {
    profile = p; f.fullName.value = p.full_name || ""; f.email.value = p.email || detail.session.user.email; f.phone.value = p.phone || "";
    $("#pName").textContent = p.full_name || "Your name"; $("#pEmail").textContent = f.email.value;
    $("#avatar").src = p.avatar_url || "assets/images/avatar.svg";
    $("#since").textContent = "Member since " + new Date(p.created_at).toLocaleDateString();
  };
  const edit = on => {
    f.fullName.disabled = f.phone.disabled = !on;
    $("#editBtn").classList.toggle("hidden", on); $("#saveBtn").classList.toggle("hidden", !on); $("#cancelBtn").classList.toggle("hidden", !on);
  };
  try { fill((await api("/profile")).profile); } catch (e) { toast(e.message, "err"); }
  $("#editBtn").onclick = () => edit(true);
  $("#cancelBtn").onclick = () => { fill(profile); edit(false); };
  f.addEventListener("submit", async e => {
    e.preventDefault();
    if (f.fullName.value.trim().length < 2) return toast("Enter your full name.", "err");
    if (!/^[0-9+\-\s]{10,15}$/.test(f.phone.value.trim())) return toast("Enter a valid phone number.", "err");
    try {
      fill((await api("/profile", { method: "PUT", body: JSON.stringify({ fullName: f.fullName.value.trim(), phone: f.phone.value.trim() }) })).profile);
      edit(false); toast("Profile updated.");
    } catch (err) { toast(err.message, "err"); }
  });
  $("#avatarFile").addEventListener("change", async e => {
    const file = e.target.files[0]; if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) return toast("Use a PNG, JPG or WebP image.", "err");
    if (file.size > 2 * 1024 * 1024) return toast("Image must be under 2 MB.", "err");
    const ext = file.type.split("/")[1].replace("jpeg", "jpg"), path = `${uid}/avatar-${Date.now()}.${ext}`;
    const { error } = await sb.storage.from(CFG.AVATAR_BUCKET).upload(path, file, { contentType: file.type, upsert: true });
    if (error) return toast("Upload failed: " + error.message + " (is the avatars bucket set up?)", "err");
    const url = sb.storage.from(CFG.AVATAR_BUCKET).getPublicUrl(path).data.publicUrl;
    try { fill((await api("/profile", { method: "PUT", body: JSON.stringify({ avatarUrl: url }) })).profile); toast("Profile picture updated."); }
    catch (err) { toast(err.message, "err"); }
  });
});
