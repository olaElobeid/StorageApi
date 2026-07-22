const apiUrl = "/api/Products";
const state = { products: [], deleteId: null };

const elements = {
  table: document.querySelector("#products-table"),
  tableWrap: document.querySelector("#table-wrap"),
  loading: document.querySelector("#loading-state"),
  error: document.querySelector("#error-state"),
  errorMessage: document.querySelector("#error-message"),
  empty: document.querySelector("#empty-state"),
  emptyTitle: document.querySelector("#empty-title"),
  emptyCopy: document.querySelector("#empty-copy"),
  emptyAdd: document.querySelector("#empty-add"),
  search: document.querySelector("#search"),
  categoryFilter: document.querySelector("#category-filter"),
  totalProducts: document.querySelector("#total-products"),
  totalUnits: document.querySelector("#total-units"),
  totalValue: document.querySelector("#total-value"),
  dialog: document.querySelector("#product-dialog"),
  form: document.querySelector("#product-form"),
  formError: document.querySelector("#form-error"),
  dialogTitle: document.querySelector("#dialog-title"),
  saveButton: document.querySelector("#save-product"),
  deleteDialog: document.querySelector("#delete-dialog"),
  deleteName: document.querySelector("#delete-product-name"),
  confirmDelete: document.querySelector("#confirm-delete"),
  toast: document.querySelector("#toast")
};

const fields = ["id", "name", "category", "shelf", "price", "count", "description"]
  .reduce((map, name) => ({ ...map, [name]: document.querySelector(`#${name === "id" ? "product-id" : name}`) }), {});

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const escapeHtml = value => String(value ?? "").replace(/[&<>'"]/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[char]);

async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers }
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      message = body.title || body.detail || message;
    } catch { /* The API may return an empty error response. */ }
    throw new Error(message);
  }

  return response.status === 204 ? null : response.json();
}

async function loadProducts() {
  showState("loading");
  try {
    state.products = await request(apiUrl);
    updateSummary();
    updateCategoryFilter();
    renderProducts();
  } catch (error) {
    elements.errorMessage.textContent = error.message;
    showState("error");
  }
}

function showState(name) {
  elements.loading.classList.toggle("hidden", name !== "loading");
  elements.error.classList.toggle("hidden", name !== "error");
  elements.empty.classList.toggle("hidden", name !== "empty");
  elements.tableWrap.classList.toggle("hidden", name !== "table");
}

function updateSummary() {
  elements.totalProducts.textContent = state.products.length.toLocaleString();
  elements.totalUnits.textContent = state.products.reduce((sum, product) => sum + product.count, 0).toLocaleString();
  elements.totalValue.textContent = money.format(state.products.reduce((sum, product) => sum + product.price * product.count, 0));
}

function updateCategoryFilter() {
  const selected = elements.categoryFilter.value;
  const categories = [...new Set(state.products.map(product => product.category).filter(Boolean))].sort();
  elements.categoryFilter.innerHTML = '<option value="">All categories</option>' + categories
    .map(category => `<option value="${escapeHtml(category)}">${escapeHtml(category)}</option>`).join("");
  if (categories.includes(selected)) elements.categoryFilter.value = selected;
}

function filteredProducts() {
  const query = elements.search.value.trim().toLowerCase();
  const category = elements.categoryFilter.value;
  return state.products.filter(product => {
    const matchesQuery = !query || [product.name, product.category, product.shelf, product.description]
      .some(value => String(value).toLowerCase().includes(query));
    return matchesQuery && (!category || product.category === category);
  });
}

function renderProducts() {
  const products = filteredProducts();
  if (!products.length) {
    const filtering = Boolean(elements.search.value || elements.categoryFilter.value);
    elements.emptyTitle.textContent = filtering ? "No matching products" : "Your inventory is empty";
    elements.emptyCopy.textContent = filtering ? "Try adjusting your search or category filter." : "Add your first product to start organizing your storage.";
    elements.emptyAdd.classList.toggle("hidden", filtering);
    showState("empty");
    return;
  }

  elements.table.innerHTML = products.map(product => `
    <tr>
      <td><div class="product-cell"><span class="product-avatar">${escapeHtml(product.name.charAt(0).toUpperCase())}</span><div><strong>${escapeHtml(product.name)}</strong><small>${escapeHtml(product.description || "No description")}</small></div></div></td>
      <td><span class="badge">${escapeHtml(product.category)}</span></td>
      <td>${escapeHtml(product.shelf)}</td>
      <td>${money.format(product.price)}</td>
      <td><span class="stock ${product.count <= 3 ? "low" : ""}">${product.count.toLocaleString()}</span></td>
      <td class="row-actions">
        <button class="row-button edit" type="button" data-action="edit" data-id="${product.id}" aria-label="Edit ${escapeHtml(product.name)}" title="Edit"><svg viewBox="0 0 24 24"><path d="m4 20 4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20Z"/><path d="m14 7 3 3"/></svg></button>
        <button class="row-button delete" type="button" data-action="delete" data-id="${product.id}" aria-label="Delete ${escapeHtml(product.name)}" title="Delete"><svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13"/></svg></button>
      </td>
    </tr>`).join("");
  showState("table");
}

function openProductDialog(product = null) {
  elements.form.reset();
  elements.formError.classList.add("hidden");
  elements.dialogTitle.textContent = product ? "Edit product" : "Add product";
  fields.id.value = product?.id || "";
  fields.name.value = product?.name || "";
  fields.category.value = product?.category || "";
  fields.shelf.value = product?.shelf || "";
  fields.price.value = product?.price ?? "";
  fields.count.value = product?.count ?? "";
  fields.description.value = product?.description || "";
  elements.dialog.showModal();
  fields.name.focus();
}

async function saveProduct(event) {
  event.preventDefault();
  if (!elements.form.reportValidity()) return;

  const id = Number(fields.id.value || 0);
  const product = {
    id,
    name: fields.name.value.trim(),
    category: fields.category.value.trim(),
    shelf: fields.shelf.value.trim(),
    price: Number(fields.price.value),
    count: Number(fields.count.value),
    description: fields.description.value.trim()
  };

  elements.saveButton.disabled = true;
  elements.saveButton.textContent = "Saving…";
  elements.formError.classList.add("hidden");
  try {
    if (id) await request(`${apiUrl}/${id}`, { method: "PUT", body: JSON.stringify(product) });
    else await request(apiUrl, { method: "POST", body: JSON.stringify(product) });
    elements.dialog.close();
    showToast(id ? "Product updated" : "Product added");
    await loadProducts();
  } catch (error) {
    elements.formError.textContent = error.message;
    elements.formError.classList.remove("hidden");
  } finally {
    elements.saveButton.disabled = false;
    elements.saveButton.textContent = "Save product";
  }
}

function askToDelete(product) {
  state.deleteId = product.id;
  elements.deleteName.textContent = product.name;
  elements.deleteDialog.showModal();
}

async function deleteProduct() {
  elements.confirmDelete.disabled = true;
  elements.confirmDelete.textContent = "Deleting…";
  try {
    await request(`${apiUrl}/${state.deleteId}`, { method: "DELETE" });
    elements.deleteDialog.close();
    showToast("Product deleted");
    await loadProducts();
  } catch (error) {
    elements.deleteDialog.close();
    showToast(error.message, true);
  } finally {
    elements.confirmDelete.disabled = false;
    elements.confirmDelete.textContent = "Delete";
  }
}

let toastTimer;
function showToast(message, isError = false) {
  clearTimeout(toastTimer);
  elements.toast.textContent = message;
  elements.toast.classList.toggle("error", isError);
  elements.toast.classList.add("show");
  toastTimer = setTimeout(() => elements.toast.classList.remove("show"), 2800);
}

document.querySelector("#add-product").addEventListener("click", () => openProductDialog());
elements.emptyAdd.addEventListener("click", () => openProductDialog());
document.querySelector("#close-dialog").addEventListener("click", () => elements.dialog.close());
document.querySelector("#cancel-dialog").addEventListener("click", () => elements.dialog.close());
document.querySelector("#cancel-delete").addEventListener("click", () => elements.deleteDialog.close());
document.querySelector("#refresh-products").addEventListener("click", loadProducts);
document.querySelector("#retry-load").addEventListener("click", loadProducts);
elements.form.addEventListener("submit", saveProduct);
elements.confirmDelete.addEventListener("click", deleteProduct);
elements.search.addEventListener("input", renderProducts);
elements.categoryFilter.addEventListener("change", renderProducts);
elements.table.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const product = state.products.find(item => item.id === Number(button.dataset.id));
  if (!product) return;
  button.dataset.action === "edit" ? openProductDialog(product) : askToDelete(product);
});

loadProducts();
