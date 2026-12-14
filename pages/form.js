import {api} from '../api.js'
import {utils} from '../utils.js'
import {showToast} from '../toast.js'
import { ApiError } from '../errors.js';

function readForm(form) {
    const data = new FormData(form)

    return {
        title: data.get('title').trim(),
        body: data.get('body').trim(),
        tags: utils.parseTags(data.get('tags')),
        due: data.get('due') || null
    };
}

function validate(note, originalDue) {
    const errors = {}
    if (!note.title) errors.title = "Give your note a title";
    if (note.due && note.due !== originalDue && note.due < utils.dayKey(new Date())) {errors.due = "Past date can't be due date"};
    return errors
}

function showErrors(form, errors) {

    for (const errorEl of form.querySelectorAll('.field-error')) {
        const field = errorEl.closest(".field").querySelector("input");
        const message = errors[field.name]

        errorEl.textContent = message ?? "";
        errorEl.hidden = !message;
        field.classList.toggle("invalid", Boolean(message))
    }
}

async function saveNote(form, id, originalDue) {
    const note = readForm(form);
    const errors = validate(note, originalDue);
    showErrors(form, errors);

    if (Object.keys(errors).length > 0) return

    const button = form.querySelector(".save");
    button.disabled = true;
    button.textContent = "Saving...";

    try {
        if (id === null) {
            await api.create(note)
            showToast("Note Saved")
            location.hash = '#/'
        } else {
            await api.update(id, note);
            showToast("Note Updated")
            location.hash = `#/notes/${id}`
        }
    } catch (err) {
        console.error(err)
        showToast(`Couldn't save the note: ${err.message}`)
    } finally {
        button.disabled = false
        button.textContent = id === null ? "Save" : "Save Changes"
    }
}

function formHtml({heading, buttonText, cancelHref}) {
    return `
        <section class = "form">
        <h1>${heading}</h1>
        <form class = "note-form" novalidate>
            <div class = "field">
                <label for = "title">Title</label>
                <input id = "title" name = "title">
                <p class = "field-error" hidden></p>
            </div>

            <div class = "field">
                <label for = "body">Body</label>
                <textarea id = "body" name = "body"></textarea>
            </div>

            <div class = "field">
                <label for = "tags">Tags</label>
                <input id = "tags" name = "tags">
                <p class = "hint">Separate tags with commas.</p>
            </div>

            <div class = "field">
                <label for = "due">Due</label>
                <input id = "due" name = "due" type = "date">
                <p class = "hint">Optional</p>
                <p class = "field-error" hidden></p>
            </div>

            <div class = "save-field">
                <button type = "submit" class = "save">${buttonText}</button>
                <a href = "${cancelHref}">Cancel</a>
            </div>
        </form>
        </section>
    `
}

export async function renderFormPage(root, params) {

    const id = params.id ? Number(params.id) : null
    const isEdit =  id !== null;

    let note = null;
    if (isEdit) {
        root.innerHTML = `<p>Loading Note...</p>`
        try {
            note  = await api.get(id)
        } catch (err) {
            console.error(err)
            if (err instanceof ApiError && err.isNotFound) {
                root.innerHTML = `
                    <div class = "state">
                        <p>This note doesn't exist. This may have been deleted</p>
                        <a href = "#/">Back to notes</a>
                    </div>
                `
                return;
            }
            
            root.innerHTML = `
                <div class = "state">
                    <p>Couldn't load the note: ${utils.escapeHTML(err.message)}</p>
                    <button class = "retry">Try again</button>
                </div>
            `
            root.querySelector(".retry").addEventListener("click", () => renderFormPage(root, params))
            return
        }
    }

    root.innerHTML = formHtml({
            heading: isEdit ? "Edit Note" : "New Note",
            buttonText: isEdit ? "Save Changes" : "Save",
            cancelHref: isEdit ? `#/notes/${id}` : "#/"
        });

    const form = root.querySelector(".note-form")

    if (isEdit) {
        form.elements.title.value = note.title ?? "";
        form.elements.body.value = note.body ?? "";
        form.elements.due.value = note.due ?? "";
        form.elements.tags.value = (note.tags ?? []).join(", ");
    }

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        saveNote(form, id, note?.due ?? null)
    })
}