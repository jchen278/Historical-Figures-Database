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
// async function insertFigure(event) {
//     event.preventDefault();

//     const idValue = document.getElementById('insertId').value;
//     const nameValue = document.getElementById('insertName').value;
//     const birthValue = document.getElementById('insertBirth').value;
//     const deathValue = document.getElementById('insertDeath').value;
//     const lifeSpanValue = document.getElementById('insertLifeSpan').value;
//     const ideologyValue = document.getElementById('insertIdeology').value;
//     const occupationValue = document.getElementById('insertOccupation').value;
//     const nationalityValue = document.getElementById('insertNationality').value;

//     const response = await fetch('/insert-demotable', {
//         method: 'POST',
//         headers: {
//             'Content-Type': 'application/json'
//         },
//         body: JSON.stringify({
//             id: idValue,
//             name: nameValue
//         })
//     });

//     const responseData = await response.json();
//     const messageElement = document.getElementById('insertResultMsg');

//     if (responseData.success) {
//         messageElement.textContent = "Data inserted successfully!";
//         fetchTableData();
//     } else {
//         messageElement.textContent = "Error inserting data!";
//     }
// }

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

// ---------------------------------------------------------------
// Initializes the webpage functionalities.
// Add or remove event listeners based on the desired functionalities.
window.onload = async function() {
    await checkDbConnection();
    const path = window.location.pathname;

    if (path === "/" || path === "/index.html") {
        await fetchTableData();
        document.getElementById("deleteDemotable").addEventListener("submit", deleteEvent);
        //document.getElementById("insertDemotable").addEventListener("submit", insertDemotable);
        document.getElementById("updateForm").addEventListener("submit", updateEvent);
    }

    if(path === "/queries.html") {
        await populateFigures();
        document.getElementById("artifactByFigure").addEventListener("submit", artifactByFigure);
    }

    if (path === "/analytics.html") {
        await populateEvents();
        const loadAggBtn = document.getElementById("loadAggregateGroupBy");
        if (loadAggBtn) {
            loadAggBtn.addEventListener("click", fetchAggregateGroupBy);
        }
        document.getElementById("getFigures").addEventListener("click", figuresInEvents);
    }
};

// General function to refresh the displayed table data. 
// You can invoke this after any table-modifying operation to keep consistency.
async function fetchTableData() {
    await fetchAndDisplayUsers();
}