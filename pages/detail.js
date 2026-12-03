import { api } from "../api.js";
import { utils } from "../utils.js";
import { showToast } from "../toast.js";
import { ApiError } from "../errors.js";

export async function renderDetailPage(root, params) {
    const id = Number(params.id)
    root.html = `<p> Loading Notes...</p>`

    let note;

    try {
        note = await api.get(id)
    } catch (err) {
        console.error(err)

        if (err instanceof ApiError && err.isNotFound) {
            root.innerHTML = `
            <div class = "state">
                <p>This note doesn't exist. This may have been deleted</p>
                <a href = "#/">Back to notes</a>
            </div>
            `
            return
        }

        root.innerHTML = `
            <div class = "load-error">
                <p>Couldn't load the note: ${utils.escapeHTML(err.message)}</p>
                <button class = "retry">Try again</button>
            </div>
        `;
        root.querySelector(".retry").addEventListner("click", () => renderDetailPage(root, params))
    }

    renderNoteDetail(root, note)
}


function renderNoteDetail(root, note) {
    const {id, title, body, tags = [], done, createdAt}  = note

    const tagHTML = tags.map((tag) => `<div class = "tag">${utils.escapeHTML(tag)}</div>`).join("")

    root.innerHTML =  `
        <section class = "get-note" data-id = "${id}">
            <div class = "note-body">
                <h3><a href = "#/notes/${id}">${utils.escapeHTML(title)}</a></h3>
                <p>${utils.escapeHTML(body)}</p>
                <footer>
                    <div class = "note-tags">${tagHTML}</div>
                    <div class = "note-created-at">Created On: ${new Date(createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                    })}</div>
                </footer>
            </div>
            <div class = "detail-actions">
                <a href = "#/notes/${id}/edit">Edit</a>
                <button class = "delete">Delete</button>
                <a href = "#/">Back</a>
            </div>
        </section>
    `;
}