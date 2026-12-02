(() => {
  "use strict";
  const config = window.SONIC_SUPABASE || {};
  if (!config.url || !config.anonKey) {
    document.body.innerHTML = '<main style="padding:30px"><h1>الإعداد مطلوب</h1><p>ضع بيانات Supabase في supabase-config.js ثم افتح الملف مرة أخرى.</p></main>';
    return;
  }

  const supabase = window.supabase.createClient(config.url, config.anonKey);
  const $ = (id) => document.getElementById(id);
  const loginBox = $("loginBox");
  const adminApp = $("adminApp");

  const checkSession = async () => {
    const { data } = await supabase.auth.getSession();
    const session = data.session;
    loginBox.classList.toggle("hidden", Boolean(session));
    adminApp.classList.toggle("hidden", !session);
    if (session) refreshAll();
  };

  $("loginBtn").addEventListener("click", async () => {
    $("loginMsg").textContent = "جاري الدخول...";
    const { error } = await supabase.auth.signInWithPassword({
      email: $("email").value.trim(),
      password: $("password").value
    });
    if (error) $("loginMsg").textContent = error.message;
    else checkSession();
  });

  $("logoutBtn").addEventListener("click", async () => {
    await supabase.auth.signOut();
    checkSession();
  });

  const refreshProducts = async () => {
    const { data, error } = await supabase.from("products").select("*").order("sort_order");
    if (error) return;
    $("productsTable").innerHTML = (data || []).map((p) => `
      <tr>
        <td>${p.name}</td><td>${p.price}</td><td>${p.active ? "مفعل" : "مخفي"}</td>
        <td><button class="btn btn-ghost" data-edit="${p.id}">تعديل</button> <button class="btn btn-ghost" data-delete="${p.id}">حذف</button></td>
      </tr>`).join("");

    document.querySelectorAll("[data-edit]").forEach((button) => button.addEventListener("click", () => editProduct(data.find((p) => p.id === button.dataset.edit))));
    document.querySelectorAll("[data-delete]").forEach((button) => button.addEventListener("click", () => deleteProduct(button.dataset.delete)));
  };

  const refreshOrders = async () => {
    const { data, error } = await supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(100);
    if (error) return;
    $("ordersTable").innerHTML = (data || []).map((order) => `
      <tr><td>${order.order_number}</td><td>${order.total}</td><td>${order.status}</td><td>${new Date(order.created_at).toLocaleString("ar-EG")}</td></tr>`).join("");
  };

  const refreshAll = () => {
    refreshProducts();
    refreshOrders();
  };

  const editProduct = (product) => {
    $("formTitle").textContent = "تعديل منتج";
    $("productId").value = product.id;
    $("brand").value = product.brand;
    $("name").value = product.name;
    $("category").value = product.category;
    $("categoryLabel").value = product.category_label;
    $("price").value = product.price;
    $("oldPrice").value = product.old_price || "";
    $("badge").value = product.badge || "";
    $("icon").value = product.icon;
    $("specs").value = (product.specs || []).join("، ");
    $("description").value = product.description || "";
    $("imageUrl").value = product.image_url || "";
  };

  const deleteProduct = async (id) => {
    if (!confirm("هل تريد حذف المنتج؟")) return;
    await supabase.from("products").delete().eq("id", id);
    refreshProducts();
  };

  $("saveBtn").addEventListener("click", async () => {
    let imageUrl = $("imageUrl").value.trim();
    const file = $("imageFile").files[0];

    if (file) {
      const safeName = `${$("productId").value || Date.now()}-${Date.now()}-${file.name}`.replace(/[^a-zA-Z0-9.-]/g, "-");
      const { data: upload, error: uploadError } = await supabase.storage.from("product-images").upload(safeName, file, { upsert: true });
      if (uploadError) {
        alert(uploadError.message);
        return;
      }
      imageUrl = supabase.storage.from("product-images").getPublicUrl(upload.path).data.publicUrl;
    }

    const id = $("productId").value.trim();
    if (!id) return alert("اكتب معرف المنتج");

    const payload = {
      id,
      brand: $("brand").value.trim(),
      name: $("name").value.trim(),
      category: $("category").value,
      category_label: $("categoryLabel").value.trim(),
      price: Number($("price").value),
      old_price: $("oldPrice").value ? Number($("oldPrice").value) : null,
      badge: $("badge").value.trim() || null,
      icon: $("icon").value.trim() || "phone",
      specs: $("specs").value.split("،").map((spec) => spec.trim()).filter(Boolean),
      description: $("description").value.trim(),
      image_url: imageUrl || null,
      active: true
    };

    const { error } = await supabase.from("products").upsert(payload);
    if (error) alert(error.message);
    else {
      alert("تم حفظ المنتج");
      refreshAll();
    }
  });

  checkSession();
})();
