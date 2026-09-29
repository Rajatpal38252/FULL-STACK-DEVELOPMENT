const form = document.querySelector("#request-form");
const requestList = document.querySelector("#requests-list");
const formMessage = document.querySelector("#form-message");
const submitButton = document.querySelector("#submit-button");
const cancelButton = document.querySelector("#cancel-button");
let editingId = null;

const escapeHtml = (value) => String(value).replace(/[&<>'"]/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#039;", '"': "&quot;"
}[character]));

function formatDate(date) {
    return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date(date));
}

function renderRequests(requests) {
    document.querySelector("#total-count").textContent = requests.length;
    document.querySelector("#open-count").textContent = requests.filter((request) => request.status !== "Resolved").length;

    if (!requests.length) {
        requestList.innerHTML = '<div class="empty-state"><span>+</span><h3>No requests yet</h3><p>Your next ticket will appear here.</p></div>';
        return;
    }

    requestList.innerHTML = requests.map((request) => `
        <article class="request-card">
            <div class="card-topline"><span class="request-id">#${String(request.id).padStart(3, "0")}</span><span class="priority-tag ${request.priority.toLowerCase()}">${escapeHtml(request.priority)} priority</span></div>
            <h3>${escapeHtml(request.description)}</h3>
            <p class="request-meta"><strong>${escapeHtml(request.category)}</strong> <span>/</span> ${escapeHtml(request.studentName)} <span>/</span> ${formatDate(request.createdAt)}</p>
            <div class="card-bottom"><span class="status ${request.status.toLowerCase().replace(" ", "-")}">${escapeHtml(request.status)}</span><div class="card-actions"><button type="button" data-edit="${request.id}">Edit</button><button type="button" data-delete="${request.id}" class="delete">Delete</button></div></div>
        </article>
    `).join("");
}

async function loadRequests() {
    requestList.innerHTML = '<div class="loading-state">Loading the queue<span>...</span></div>';
    try {
        const response = await fetch("/api/requests");
        if (!response.ok) throw new Error("Could not load requests");
        renderRequests(await response.json());
    } catch (error) {
        requestList.innerHTML = '<div class="empty-state"><h3>Queue unavailable</h3><p>Check that the campus server is running.</p></div>';
    }
}

function getFormData() {
    return Object.fromEntries(new FormData(form).entries());
}

function resetForm() {
    form.reset();
    editingId = null;
    document.querySelector("#form-title").textContent = "Tell us what happened";
    submitButton.innerHTML = 'Send request <span>-></span>';
    cancelButton.classList.add("hidden");
}

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const method = editingId ? "PUT" : "POST";
    const endpoint = editingId ? `/api/requests/${editingId}` : "/api/requests";
    submitButton.disabled = true;
    formMessage.textContent = editingId ? "Updating..." : "Sending...";

    try {
        const response = await fetch(endpoint, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(getFormData()) });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message);
        formMessage.textContent = editingId ? "Request updated." : "Request sent to the queue.";
        resetForm();
        await loadRequests();
    } catch (error) {
        formMessage.textContent = error.message;
    } finally {
        submitButton.disabled = false;
    }
});

requestList.addEventListener("click", async (event) => {
    const editButton = event.target.closest("[data-edit]");
    const deleteButton = event.target.closest("[data-delete]");
    if (editButton) {
        const response = await fetch(`/api/requests/${editButton.dataset.edit}`);
        const request = await response.json();
        editingId = request.id;
        Object.entries(request).forEach(([key, value]) => {
            const field = form.elements[key];
            if (field && field.type !== "radio") field.value = value;
        });
        form.querySelector(`input[name="priority"][value="${request.priority}"]`).checked = true;
        document.querySelector("#form-title").textContent = "Tune the request";
        submitButton.innerHTML = 'Save changes <span>-></span>';
        cancelButton.classList.remove("hidden");
        form.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    if (deleteButton && confirm("Delete this request?")) {
        await fetch(`/api/requests/${deleteButton.dataset.delete}`, { method: "DELETE" });
        await loadRequests();
    }
});

cancelButton.addEventListener("click", resetForm);
document.querySelector("#refresh-button").addEventListener("click", loadRequests);
loadRequests();
