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

    const response = await fetch('/check-db-connection', {
        method: "GET"
    });

    // Hide the loading GIF once the response is received.
    loadingGifElem.style.display = 'none';
    // Display the statusElem's text in the placeholder.
    statusElem.style.display = 'inline';

    response.text()
    .then((text) => {
        statusElem.textContent = text;
    })
    .catch((error) => {
        statusElem.textContent = 'connection timed out';  // Adjust error handling if required.
    });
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

// Inserts new records into the demotable.
async function insertEvent(event) {
    event.preventDefault();

    const eventID = document.getElementById('insertId').value
    const movementID = document.getElementById('insertMovementId').value
    const name = document.getElementById('insertName').value
    const type = document.getElementById('insertType').value
    const startDate = new Date(document.getElementById('insertBirth').value).toISOString().slice(0, 10)
    const endDate = new Date(document.getElementById('insertDeath').value).toISOString().slice(0, 10)
    const duration = document.getElementById('insertDuration').value

    const response = await fetch('/insert-event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            eventID,
            movementID,
            name,
            type,
            startDate,
            endDate,
            duration
        })
    });

    const result = await response.json();
    const msg = document.getElementById('insertResultMsg');
    msg.textContent = result.success ? "Event inserted successfully!" : "Error inserting event.";
    
    if (result.success) fetchTableData();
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

    if (response.status === 204) {
        messageElement.textContent = "event updated successfully!";
        fetchTableData();
    } else {
        messageElement.textContent = "Error updating event!";
    }
}

// Projects selected HistoricalFigure columns via POST /project-columns
async function projectColumns(event) {
    event.preventDefault();

    const form = document.getElementById('projectionForm');
    const checked = Array.from(form.querySelectorAll('input[name="projCol"]:checked')).map((el) => el.value);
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
    newRow.style.marginBottom = "10px";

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

        <span style="margin: 0 10px;"> = </span>
        <input type="hidden" class="op-input" value="=">

        <input type="text" class="val-input" placeholder="Value">
        <button type="button" onclick="this.parentElement.remove()">Remove</button>
    `;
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
        messageElement.textContent = 'Error loading aggregate data.';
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

// Fills the aggregate HAVING table (movements with >= X events)
async function fetchAggregateHaving() {
    const thresholdVal = document.getElementById('havingThresholdInput').value;
    const messageElement = document.getElementById('aggregateHavingMsg');
    const tableElement = document.getElementById('aggregateHavingTable');
    
    if (!tableElement || !messageElement) return;
    
    const tableBody = tableElement.querySelector('tbody');

    if (!thresholdVal || thresholdVal < 1) {
        messageElement.textContent = 'Please enter valid number of events (1 or more).';
        tableElement.style.display = 'none';
        return;
    }

    const response = await fetch(`/movements-threshold?threshold=${thresholdVal}`, {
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
        messageElement.textContent = `No movements found with ${thresholdVal} or more events.`;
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

    messageElement.textContent = `Successfully found ${rows.length} movement(s).`;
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
        messageElement.textContent = 'Error loading nested aggregate data.';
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
    const response = await fetch(`/citation/${encodeURIComponent(urlValue)}`, {
        method: 'GET'
    });
    const responseData = await response.json();
    const citation = responseData.citation;
    const msg = document.getElementById('citationResultMsg');
    if (msg) msg.textContent = citation;
}

// ---------------------------------------------------------------
// Initializes the webpage functionalities.
// Add or remove event listeners based on the desired functionalities.
window.onload = async function() {
    await checkDbConnection();
    const path = window.location.pathname;

    if (path === "/" || path === "/index.html") {
        await fetchTableData();
        document.getElementById("deleteDemotable").addEventListener("submit", deleteEvent);
        document.getElementById("insertForm").addEventListener("submit", insertEvent);
        document.getElementById("updateForm").addEventListener("submit", updateEvent);
    }

    if (path === "/queries.html") {
        document.getElementById('addConditionBtn').addEventListener('click', addFilterRow);
        document.getElementById('searchFiguresBtn').addEventListener('click', executeSelection);

        await populateFigures();
        document.getElementById("artifactByFigure").addEventListener("submit", artifactByFigure);

        const projectionForm = document.getElementById('projectionForm');
        if (projectionForm) {
            projectionForm.addEventListener('submit', projectColumns);
        }
    }

    if (path === "/analytics.html") {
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

    if (path === "/" || path === "/index.html") {
        const citationForm = document.getElementById('citationForm');
        if (citationForm) {
            citationForm.addEventListener('submit', (e) => {
                e.preventDefault();
                viewCitation();
            });
        }
    }
};

// General function to refresh the displayed table data. 
// You can invoke this after any table-modifying operation to keep consistency.
async function fetchTableData() {
    await fetchAndDisplayUsers();
}