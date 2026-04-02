/*
 * These functions below are for various webpage functionalities. 
 * Each function serves to process data on the frontend:
 *      - Before sending requests to the backend.
 *      - After receiving responses from the backend.
 * 
 * To tailor them to your specific needs,
 * adjust or expand these functions to match both your 
 *   backend endpoints 
 * and 
 *   HTML structure.
 * 
 */


// This function checks the database connection and updates its status on the frontend.
async function checkDbConnection() {
    const statusElem = document.getElementById('dbStatus');
    const loadingGifElem = document.getElementById('loadingGif');

    const finish = (text) => {
        if (loadingGifElem) {
            loadingGifElem.style.display = 'none';
        }
        if (statusElem) {
            statusElem.style.display = 'inline';
            statusElem.textContent = text;
        }
    };

    try {
        const response = await fetch('/check-db-connection', {
            method: 'GET'
        });
        const text = await response.text();
        finish(text || (response.ok ? 'unknown status' : `HTTP ${response.status}`));
    } catch (error) {
        finish('connection timed out');
    }
}

// Fetches data from the demotable and displays it.
async function fetchAndDisplayUsers() {
    const tableElement = document.getElementById('figureTable');
    const tableBody = tableElement.querySelector('tbody');

    const response = await fetch('/events', {
        method: 'GET'
    });

    const responseData = await response.json();
    const demotableContent = responseData.events;

    // Always clear old, already fetched data before new fetching process.
    if (tableBody) {
        tableBody.innerHTML = '';
    }

    demotableContent.forEach(event => {
        const row = tableBody.insertRow();
        event.forEach((field, index) => {
            if (index === 4 || index == 5) {
                field = new Date(field).toISOString().slice(0, 10);
            }
            
            const cell = row.insertCell(index);
            cell.textContent = field;
        });
    });
}

// This function deletes events
async function deleteEvent(event) {
    event.preventDefault();

    const idValue = document.getElementById('deleteId').value;

    const existsResponse = await fetch(`/event/${idValue}`, {
        method: 'GET'
    });

    const messageElement = document.getElementById('deleteResultMsg');

    if (existsResponse.status === 404) {
        messageElement.textContent = "Invalid eventID!";
        return;
    }

    const response = await fetch(`/delete-event?eventID=${idValue}`, {
        method: 'DELETE'
    });
    const responseData = await response.json();
    
    if (responseData.success) {
        
        messageElement.textContent = "event deleted successfully!";
        fetchTableData();
    } else {
        messageElement.textContent = "Error deleting event!";
    }
}

// Inserts a new Event row via POST /insert-event
async function insertEvent(event) {
    event.preventDefault();

    const msg = document.getElementById('insertResultMsg');
    const eventID = document.getElementById('insertId').value;

    const existsEvent = await fetch(`/event/${eventID}`, {
        method: 'GET'
    });

    if (existsEvent.status !== 404) {
        msg.textContent = "eventID must be Unqiue!";
        return;
    }

    const movementID = document.getElementById('insertMovementId').value;

    const name = document.getElementById('insertName').value;
    const type = document.getElementById('insertType').value;
    const birthInput = document.getElementById('insertBirth').value;
    const deathInput = document.getElementById('insertDeath').value;
    const duration = document.getElementById('insertDuration').value;

    const startD = new Date(birthInput);
    const endD = new Date(deathInput);
    if (!birthInput || !deathInput || Number.isNaN(startD.getTime()) || Number.isNaN(endD.getTime())) {
        msg.textContent = 'Please choose valid Start and End dates.';
        return;
    }
    const startDate = startD.toISOString().slice(0, 10);
    const endDate = endD.toISOString().slice(0, 10);

    let response;
    try {
        response = await fetch('/insert-event', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                eventID: eventID === '' ? null : Number(eventID),
                movementID: movementID === '' ? null : Number(movementID),
                name,
                type,
                startDate,
                endDate,
                duration
            })
        });
    } catch (e) {
        msg.textContent = 'Network error while inserting.';
        return;
    }

    if (response.error !== undefined && response.error === "MovementID does not exist.") {
        return response.error;
    }

    let result = {};
    try {
        result = await response.json();
    } catch (e) {
        msg.textContent = 'Server did not return JSON (wrong URL or server error).';
        return;
    }

    if (result.success) {
        msg.textContent = 'Event inserted successfully!';
        fetchTableData();
    } else {
        const detail = result.error || result.message || '';
        msg.textContent = detail
            ? `Insert failed: ${detail}`
            : 'Insert failed (duplicate EventID, invalid MovementID, or database error). Check server logs.';
    }
}

// Updates data of Event.
async function updateEvent(event) {
    event.preventDefault();

    const idValue = document.getElementById('updateId').value;

    const existsResponse = await fetch(`/event/${idValue}`, {
        method: 'GET'
    });

    const messageElement = document.getElementById('updateResultMsg');

    if (existsResponse.status === 404) {
        messageElement.textContent = "Invalid eventID!";
        return;
    }

    const exists = await existsResponse.json();

    const movementValue = document.getElementById('updateMovementId').value || exists.event[0];
    const nameValue = document.getElementById('updateName').value || exists.event[2];
    const typeValue = document.getElementById('updateType').value || exists.event[3];
    const birthValue = document.getElementById('updateBirth').value || exists.event[4];
    const deathValue = document.getElementById('updateDeath').value || exists.event[5];
    const startDate = new Date(birthValue).toISOString().slice(0, 10);
    const endDate = new Date(deathValue).toISOString().slice(0, 10);
    const lifeSpanValue = document.getElementById('updateDuration').value || exists.event[6];

    const response = await fetch('/update-event', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            movementID: movementValue,
            eventID: idValue,
            name: nameValue,
            type: typeValue,
            startDate,
            endDate,
            duration: lifeSpanValue
        })
    });

    if (response.status === 400) {
        const data = await response.json();
        messageElement.textContent = data.message;
    } else if (response.status === 204) {
        messageElement.textContent = "event updated successfully!";
        fetchTableData();
    } else {
        messageElement.textContent = "Error updating event!";
    }
}

function addProjectionOrderItem(list, col) {
    const li = document.createElement('li');
    li.dataset.projCol = col;
    li.style.marginBottom = '6px';
    li.innerHTML =
        '<span style="min-width:130px;display:inline-block;">' +
        col +
        '</span> ' +
        '<button type="button" class="proj-order-up" aria-label="Move up">↑</button> ' +
        '<button type="button" class="proj-order-down" aria-label="Move down">↓</button>';
    list.appendChild(li);
}

function syncProjectionOrderList() {
    const form = document.getElementById('projectionForm');
    const list = document.getElementById('projectionOrderList');
    if (!form || !list) {
        return;
    }

    const checkedVals = new Set(
        Array.from(form.querySelectorAll('input[name="projCol"]:checked')).map((i) => i.value)
    );

    for (const li of Array.from(list.querySelectorAll('li'))) {
        if (!checkedVals.has(li.dataset.projCol)) {
            li.remove();
        }
    }

    for (const cb of form.querySelectorAll('input[name="projCol"]')) {
        if (!cb.checked) {
            continue;
        }
        const col = cb.value;
        if (!list.querySelector(`li[data-proj-col="${col}"]`)) {
            addProjectionOrderItem(list, col);
        }
    }
}

function getProjectionColumnsInOrder() {
    const form = document.getElementById('projectionForm');
    const list = document.getElementById('projectionOrderList');
    if (!form) {
        return [];
    }

    const checkedSet = new Set(
        Array.from(form.querySelectorAll('input[name="projCol"]:checked')).map((i) => i.value)
    );

    const ordered = list
        ? Array.from(list.querySelectorAll('li')).map((li) => li.dataset.projCol)
        : [];
    let cols = ordered.filter((c) => checkedSet.has(c));

    if (cols.length === 0 && checkedSet.size > 0) {
        cols = Array.from(form.querySelectorAll('input[name="projCol"]:checked')).map((i) => i.value);
    }

    return cols;
}

function initProjectionOrderControls() {
    const form = document.getElementById('projectionForm');
    const list = document.getElementById('projectionOrderList');
    if (!form || !list) {
        return;
    }

    form.querySelectorAll('input[name="projCol"]').forEach((cb) => {
        cb.addEventListener('change', syncProjectionOrderList);
    });

    list.addEventListener('click', (e) => {
        const btn = e.target.closest('.proj-order-up, .proj-order-down');
        if (!btn || !list.contains(btn)) {
            return;
        }
        const li = btn.closest('li');
        if (!li) {
            return;
        }
        if (btn.classList.contains('proj-order-up')) {
            const prev = li.previousElementSibling;
            if (prev) {
                list.insertBefore(li, prev);
            }
        } else if (btn.classList.contains('proj-order-down')) {
            const next = li.nextElementSibling;
            if (next) {
                list.insertBefore(next, li);
            }
        }
    });
}

// Projects selected HistoricalFigure columns via POST /project-columns (column order = order in #projectionOrderList)
async function projectColumns(event) {
    event.preventDefault();

    const form = document.getElementById('projectionForm');
    syncProjectionOrderList();
    const checked = getProjectionColumnsInOrder();
    const messageElement = document.getElementById('projectionResultMsg');
    const table = document.getElementById('projectionTable');
    const thead = document.getElementById('projectionTableHead');
    const tbody = table.querySelector('tbody');

    if (checked.length === 0) {
        messageElement.textContent = 'Select at least one column.';
        table.style.display = 'none';
        return;
    }

    const response = await fetch('/project-columns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ columns: checked })
    });

    const responseData = await response.json();

    if (!response.ok || !responseData.success) {
        messageElement.textContent = responseData.message || 'Projection failed.';
        table.style.display = 'none';
        return;
    }

    const data = responseData.data;
    messageElement.textContent = `Showing ${data.length} row(s).`;

    thead.innerHTML = '<tr>' + checked.map((c) => `<th>${c}</th>`).join('') + '</tr>';
    tbody.innerHTML = '';

    data.forEach((row) => {
        const tr = tbody.insertRow();
        row.forEach((cell, index) => {
            const td = tr.insertCell();
            const colName = checked[index];
            if ((colName === 'BirthDate' || colName === 'DeathDate') && cell) {
                td.textContent = new Date(cell).toISOString().slice(0, 10);
            } else {
                td.textContent = cell != null ? cell : 'N/A';
            }
        });
    });

    table.style.display = 'table';
}





// --------------------------------------------------------------

// populates the figure selector with all figures
async function populateFigures() {
    const response = await fetch('/figures', {
        method: 'GET'
    });

    const responseData = await response.json();
    const figures = responseData.figures;

    const dropdown = document.getElementById("figureArtifactId");

    dropdown.innerHTML = '';

    const defaultOption = document.createElement("option");
    defaultOption.value = "";
    defaultOption.textContent = "Select a figure...";
    dropdown.appendChild(defaultOption);

    figures.forEach(figure => {
        const option = document.createElement("option");

        option.value = figure[0];
        option.textContent = `${figure[0]} - ${figure[1]}`;

        dropdown.appendChild(option);
    });
}

// populates ArtifactByFigure table with artifacts by the selected figure
async function artifactByFigure(event) {
    event.preventDefault();

    const idValue = document.getElementById('figureArtifactId').value;

    const exists = await fetch(`/figure/${idValue}`, {
        method: 'GET'
    });

    const messageElement = document.getElementById('artifactsResultMsg');

    if (exists.status === 404) {
        messageElement.textContent = "Invalid figureID!";
        return;
    }

    const response = await fetch(`/artifacts-by-figure?figureID=${idValue}`, {
        method: 'GET'
    });

    const responseData = await response.json();
    const demotableContent = responseData.artifacts;

    if (responseData.success) {
        const tableElement = document.getElementById('artifactTable');
        const tableBody = tableElement.querySelector('tbody');

         // Always clear old, already fetched data before new fetching process.
        if (tableBody) {
            tableBody.innerHTML = '';
        }

        demotableContent.forEach(artifact => {
            const row = tableBody.insertRow();
            artifact.forEach((field, index) => {
                if ([4,5,6,7].includes(index)) {
                    if (field === null) {
                        field = "NA";
                    }
                }

                const cell = row.insertCell(index);
                cell.textContent = field;
            });
        });

        messageElement.textContent = "artifactes uploaded successfully!";
    } else {
        messageElement.textContent = "Error uploading artifactes!";
    }
}

// ---------------------------------------------------------------

function addFilterRow() {
    const container = document.getElementById('filter-container');
    const newRow = document.createElement('div');
    newRow.className = 'filter-row';

    newRow.innerHTML = `
        <select class="logic-input">
            <option value="AND">AND</option>
            <option value="OR">OR</option>
        </select>

        <select class="field-input">
            <option value="FigureID">Figure ID</option>
            <option value="Name">Name</option>
            <option value="BirthDate">Birth Date</option>
            <option value="DeathDate">Death Date</option>
            <option value="Lifespan">Lifespan</option>
            <option value="Ideology">Ideology</option>
            <option value="Occupation">Occupation</option>  
            <option value="Nationality">Nationality</option>
        </select>

        <span> = </span>
        <input type="text" class="val-input">

        <button type="button" onclick="this.parentElement.remove()">Remove</button>
    `;

    const fieldSelect = newRow.querySelector('.field-input');
    const input = newRow.querySelector('.val-input');

    fieldSelect.addEventListener('change', () => {
        input.type = (fieldSelect.value === "FigureID" || fieldSelect.value === "Lifespan") 
                     ? "number" 
                     : (fieldSelect.value === "BirthDate" || fieldSelect.value === "DeathDate") 
                         ? "date" 
                         : "text";
        input.value = "";
    });

    container.appendChild(newRow);
}

async function executeSelection() {
    const rows = document.getElementsByClassName('filter-row');
    let queryString = "";

    for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        
        const field = row.querySelector('.field-input').value;
        const val = row.querySelector('.val-input').value;
        const logic = row.querySelector('.logic-input').value;

        if (i > 0) queryString += "&";
        
        queryString += `field${i}=${field}&val${i}=${val}&logic${i}=${logic}`;
    }

    const response = await fetch(`/filter-figures?${queryString}`);
    const result = await response.json();
    
    displaySelectionResults(result.data);
}

function displaySelectionResults(data) {
    const table = document.getElementById('selectionTable');
    const tbody = table.getElementsByTagName('tbody')[0];
    const msg = document.getElementById('selectionResultMsg');

    if (!data || data.length === 0) {
        table.style.display = 'none';
        msg.innerText = "No figures match those criteria.";
        return;
    }

    msg.innerText = "Successfully found " + data.length + " figures.";
    table.style.display = 'table';
    tbody.innerHTML = ''; 

    data.forEach(rowData => {
        const tr = tbody.insertRow();
        rowData.forEach((cellData, index) => {
            const td = tr.insertCell();
            if ((index === 2 || index === 3) && cellData) {
                td.textContent = new Date(cellData).toISOString().slice(0, 10);
            } else {
                td.textContent = cellData !== null ? cellData : "N/A";
            }
        });
    });
}

// populates the event selector with all events
async function populateEvents() {
    const response = await fetch('/events', {
        method: 'GET'
    });

    const responseData = await response.json();
    const demotableContent = responseData.events;

    const dropdown = document.getElementById("figuresInEvents");

    dropdown.innerHTML = '';
    const noEvent = document.createElement("option");
    noEvent.value = "";
    noEvent.textContent = "..."
    dropdown.appendChild(noEvent);

    demotableContent.forEach(event => {
        const option = document.createElement("option");
        option.value = event[1];
        option.textContent = `${event[1]} - ${event[2]}`;
        dropdown.appendChild(option);
    });
}

// gets figures that participated in all selected events
async function figuresInEvents(event) {
    event.preventDefault();

    const dropdown = document.getElementById("figuresInEvents");
    const selectedOptions = Array.from(dropdown.selectedOptions);
    const selectedIds = selectedOptions.map(option => option.value).filter(id => id !== "");

    let response;

    if  (selectedIds.length === 0) {
        response = await fetch(`/figures`, {
            method: 'GET'
        });
    } else {
        response = await fetch(`/figures-in-selected-events?eventIDs=${selectedIds.join(',')}`, {
        method: 'GET'
    });
    }

    const responseData = await response.json();
    let demotableContent;
    if  (selectedIds.length === 0) {
        demotableContent = responseData.figures;
    } else {
        demotableContent = responseData.figures;
    }

    const messageElement = document.getElementById("figuresResultMsg");

    if (responseData.success) {
        const tableElement = document.getElementById('figureTable');
        const tableBody = tableElement.querySelector('tbody');

         // Always clear old, already fetched data before new fetching process.
        if (tableBody) {
            tableBody.innerHTML = '';
        }

        demotableContent.forEach(figure => {
            const row = tableBody.insertRow();
            figure.splice(2);
            figure.forEach((field, index) => {
                const cell = row.insertCell(index);
                cell.textContent = field;
            });
        });

        messageElement.textContent = "figures uploaded successfully!";
    } else {
        messageElement.textContent = "Error uploading figures!";
    }
}  

// Fills the aggregate GROUP BY table (events per movement) from /important-movements.
async function fetchAggregateGroupBy() {
    const messageElement = document.getElementById('aggregateGroupByMsg');
    const tableElement = document.getElementById('aggregateGroupByTable');
    if (!tableElement || !messageElement) {
        return;
    }
    const tableBody = tableElement.querySelector('tbody');

    const response = await fetch('/important-movements', {
        method: 'GET'
    });

    const responseData = await response.json();

    if (!response.ok || !responseData.success) {
        const detail = responseData?.message || responseData?.error || '';
        messageElement.textContent = detail
            ? `Error loading aggregate data: ${detail}`
            : `Error loading aggregate data (HTTP ${response.status}).`;
        return;
    }

    const rows = responseData.rows;
    if (tableBody) {
        tableBody.innerHTML = '';
    }

    rows.forEach((row) => {
        const tr = tableBody.insertRow();
        row.forEach((field, index) => {
            const cell = tr.insertCell(index);
            cell.textContent = field != null ? field : '';
        });
    });

    messageElement.textContent = 'Loaded successfully.';
}

// Fills the aggregate HAVING table (organzations with >= X figures)
async function fetchAggregateHaving() {
    const thresholdVal = document.getElementById('havingThresholdInput').value;
    const messageElement = document.getElementById('aggregateHavingMsg');
    const tableElement = document.getElementById('aggregateHavingTable');
    
    if (!tableElement || !messageElement) return;
    
    const tableBody = tableElement.querySelector('tbody');

    if (!thresholdVal || thresholdVal < 1) {
        messageElement.textContent = 'Please enter valid number of figures (1 or more).';
        tableElement.style.display = 'none';
        return;
    }

    const response = await fetch(`/organizations-threshold?threshold=${thresholdVal}`, {
        method: 'GET'
    });

    const responseData = await response.json();

    if (!response.ok || !responseData.success) {
        messageElement.textContent = 'Error loading HAVING aggregate data.';
        tableElement.style.display = 'none';
        return;
    }

    const rows = responseData.data;

    if (rows.length === 0) {
        messageElement.textContent = `No organizations found with ${thresholdVal} or more figures.`;
        tableElement.style.display = 'none';
        return;
    }

    if (tableBody) {
        tableBody.innerHTML = '';
    }

    rows.forEach((row) => {
        const tr = tableBody.insertRow();
        row.forEach((field, index) => {
            const cell = tr.insertCell(index);
            cell.textContent = field != null ? field : '';
        });
    });

    messageElement.textContent = `Successfully found ${rows.length} organization(s).`;
    tableElement.style.display = 'table';
}

async function fetchNestedGeographicAggregate() {
    const messageElement = document.getElementById('nestedAggregateMsg');
    const tableElement = document.getElementById('nestedAggregateTable');
    if (!tableElement || !messageElement) {
        return;
    }
    const tableBody = tableElement.querySelector('tbody');

    const response = await fetch('/geographical-distribution', { method: 'GET' });
    const responseData = await response.json();

    if (!response.ok || !responseData.success) {
        const detail = responseData?.message || responseData?.error || '';
        messageElement.textContent = detail
            ? `Error loading nested aggregate data: ${detail}`
            : `Error loading nested aggregate data (HTTP ${response.status}).`;
        if (tableBody) tableBody.innerHTML = '';
        return;
    }

    const rows = responseData.rows || [];
    if (tableBody) {
        tableBody.innerHTML = '';
    }

    rows.forEach((row) => {
        const tr = tableBody.insertRow();
        row.forEach((field, index) => {
            const cell = tr.insertCell(index);
            cell.textContent = field != null ? field : '';
        });
    });

    messageElement.textContent = rows.length ? `Loaded ${rows.length} row(s).` : 'No data returned.';
}

async function viewCitation() {
    const urlValue = document.getElementById('url').value;
    const msg = document.getElementById('citationResultMsg');
    if (!msg) return;

    if (!urlValue) {
        msg.textContent = 'Please enter a citation URL.';
        return;
    }

    const response = await fetch(`/citation/${encodeURIComponent(urlValue)}`, {
        method: 'GET'
    });

    let responseData = null;
    try {
        responseData = await response.json();
    } catch {
        msg.textContent = 'Server returned a non-JSON response while fetching citation.';
        return;
    }

    if (response.ok && responseData && responseData.success) {
        msg.textContent = responseData.citation;
    } else {
        msg.textContent = responseData?.message || `Failed to fetch citation (HTTP ${response.status}).`;
    }
}










/*
helper functions
*/
// For "Aggregation with GROUP BY"
async function fetchAggregateGroupByHelper() {
    const tableBody = document.querySelector("#aggregateGroupByTable tbody");
    try {
        const response = await fetch('/important-movements'); // Ensure this route is in your Express app
        const data = await response.json();

        tableBody.innerHTML = ""; 
        data.forEach(row => {
            const tr = document.createElement("tr");
            // Oracle returns columns in ALL CAPS: [NAME, TOTAL_EVENTS]
            tr.innerHTML = `<td>${row[0]}</td><td>${row[1]}</td>`;
            tableBody.appendChild(tr);
        });
    } catch (err) {
        document.getElementById("aggregateGroupByMsg").innerText = "Failed to load data.";
    }
}

// For "Nested aggregation"
async function fetchNestedGeographicAggregateHelper() {
    const tableBody = document.querySelector("#nestedAggregateTable tbody");
    try {
        const response = await fetch('/geographic-distribution');
        const data = await response.json();

        tableBody.innerHTML = "";
        data.forEach(row => {
            const tr = document.createElement("tr");
            // row[0] is Country, row[1] is MaxEvents
            tr.innerHTML = `<td>${row[0]}</td><td>${row[1]}</td>`;
            tableBody.appendChild(tr);
        });
    } catch (err) {
        console.error(err);
    }
}


// ---------------------------------------------------------------
// Initializes the webpage functionalities.
// Add or remove event listeners based on the desired functionalities.
window.onload = async function() {
    await checkDbConnection();
    const path = window.location.pathname.replace(/\\/g, '/');

    if (path === '/' || path.endsWith('/index.html')) {
        await fetchTableData();
        document.getElementById('deleteDemotable').addEventListener('submit', deleteEvent);
        const insertForm = document.getElementById('insertForm');
        if (insertForm) {
            insertForm.addEventListener('submit', insertEvent);
        }
        document.getElementById('updateForm').addEventListener('submit', updateEvent);
        const citationForm = document.getElementById('citationForm');
        if (citationForm) {
            citationForm.addEventListener('submit', (e) => {
                e.preventDefault();
                viewCitation();
            });
        }
    }

    if (path.endsWith('/queries.html')) {
        await populateFigures();
       document.getElementById('addConditionBtn').addEventListener('click', addFilterRow);
        document.getElementById('searchFiguresBtn').addEventListener('click', executeSelection);

        await populateFigures();
        document.getElementById("artifactByFigure").addEventListener("submit", artifactByFigure);

        const projectionForm = document.getElementById('projectionForm');
        if (projectionForm) {
            initProjectionOrderControls();
            projectionForm.addEventListener('submit', projectColumns);
        }
    }

    if (path.endsWith('/analytics.html')) {
        await populateEvents();

        const loadAggBtn = document.getElementById("loadAggregateGroupBy");
        if (loadAggBtn) {
            loadAggBtn.addEventListener("click", fetchAggregateGroupBy);
        }
        const loadHavingBtn = document.getElementById("loadAggregateHavingBtn");
        if (loadHavingBtn) {
            loadHavingBtn.addEventListener("click", fetchAggregateHaving);
        }
        const nestedBtn = document.getElementById("loadNestedAggregateBtn");
        if (nestedBtn) {
            nestedBtn.addEventListener("click", fetchNestedGeographicAggregate);
        }
        document.getElementById("getFigures").addEventListener("click", figuresInEvents);
    }
};

// General function to refresh the displayed table data. 
// You can invoke this after any table-modifying operation to keep consistency.
async function fetchTableData() {
    await fetchAndDisplayUsers();
}




