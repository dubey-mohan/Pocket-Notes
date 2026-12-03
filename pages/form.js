import {api} from '../api.js'
import {utils} from '../utils.js'
import {showToast} from '../toast.js'

export function renderFormPage(root) {

    root.innerHTML = `
    <section class = "form">
    <h1>New Note</h1>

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
                <button type = "submit" class = "save">Save Note</button>
                <a href = "#/">Cancel</a>
            </div>
        </form>
    </section>
    `
    const form = root.querySelector(".note-form")

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        saveNote(form)
    })

    function readForm(form) {
        const data = new FormData(form)

        return {
            title: data.get('title').trim(),
            body: data.get('body').trim(),
            tags: utils.parseTags(data.get('tags')),
            due: data.get('due') || null
        };
    }

    function validate(note) {
        const errors = {}
        if (!note.title) errors.title = "Give your note a title";
        if (note.due && note.due < utils.dayKey(new Date())) {errors.due = "Past date can't be due date"};
        return errors
    }

    function showErrors(form, errors) {

        for (const errorEl of form.querySelectorAll('.field-error')) {
            const field = errorEl.closest(".field").querySelector("input");
            const message = errors[field.name]

            errorEl.textContent = message ?? "";
            errorEl.hidden = false;
            field.classList.toggle("invalid", Boolean(message))
        }
    }

    async function saveNote(form) {
        const note = readForm(form);
        const errors = validate(note);
        showErrors(form, errors);

        if (Object.keys(errors).length > 0) return

        const button = form.querySelector(".save");
        button.disabled = true;
        button.textContent = "Saving...";

        try {
            await api.create(note)
            showToast("Note Saved")
            location.hash = '#/'
        } catch (err) {
            console.error(err)
            showToast(`Couldn't save the note: ${err.message}`)
        } finally {
            button.disabled = false
            button.textContent = 'Save Note'
        }
    }
}