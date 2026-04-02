const express = require('express');
const appService = require('./appService');

const router = express.Router();

// ----------------------------------------------------------
// API endpoints
// Modify or extend these routes based on your project's needs.
router.get('/check-db-connection', async (req, res) => {
    const isConnect = await appService.testOracleConnection();
    if (isConnect) {
        res.send('connected');
    } else {
        res.send('unable to connect');
    }
});

router.post("/insert-event", async (req, res) => {
    try {
        const { eventID, movementID, name, type, startDate, endDate, duration } = req.body;
        const { success, error } = await appService.insertEvent(
            eventID,
            movementID,
            name,
            type,
            startDate,
            endDate,
            duration
        );
        if (success) {
            res.json({ success });
        } else {
            res.status(500).json({ success, error });
        }
    } catch (err) {
        res.status(500).json({
            success: false,
            error: err.message || 'Database error during insert.'
        });
    }
});

router.get('/figures', async (req, res) => {
    const tableContent = await appService.fetchFigures();
    if (tableContent !== false) {
        res.status(200).json({ success: true, figures: tableContent });
    } else {
        res.status(500).json({ success: false });
    }
});

router.get('/events', async (req, res) => {
    const tableContent = await appService.fetchEvents();
    if (tableContent !== false) {
        res.status(200).json({ success: true, events: tableContent });
    } else {
        res.status(500).json({ success: false });
    }
});

router.get('/event/:id', async (req, res) => {
    const result = await appService.fetchEvent(req.params.id);
    if (result !== false) {
        res.status(200).json({ success: true, event: result });
    } else {
        res.status(404).json({ success: false });
    }
});


router.get('/figure/:id', async (req, res) => {
    const result = await appService.fetchFigure(req.params.id);
    if (result !== false) {
        res.status(200).json({ success: true, figure: result });
    } else {
        res.status(404).json({ success: false });
    }
});

router.post("/update-event", async (req, res) => {
    const updateResult = await appService.updateEvent(req.body);
    if (updateResult === true) {
        res.sendStatus(204);
    } else if (updateResult.includes("ORA-02291")) {
        res.status(400).json({ success: false, message: "movementID does not exist." });
    } else {
        res.status(500).json({ success: false });
    }
});

router.delete("/delete-event", async (req, res) => {
    const { eventID } = req.query;
    const deleteResult = await appService.deleteEvent(eventID);
    if (deleteResult !== false) {
        res.status(200).json({ success: true });
    } else {
        res.status(500).json({ success: false });
    }
});

router.get("/filter-figures", async (req, res) => {
    const filters = [];
    let i = 0;

    while (req.query[`field${i}`]) {
        let val = req.query[`val${i}`];
        const op = "=";

        filters.push({
            field: req.query[`field${i}`],
            operator: op,
            value: val,
            logic: req.query[`logic${i}`]
        });
        i++;
    }
    

    const data = await appService.selectFiguresDynamic(filters);

    if (data !== false) {
        return res.status(200).json({ success: true, data });
    }

    return res.status(500).json({ success: false, message: "Invalid query" });
});

router.get('/organizations-threshold', async (req, res) => {
    const threshold = parseInt(req.query.threshold) || 1;
    
    const data = await appService.getOragnizationWithMinFigures(threshold);
    
    if (data) {
        res.status(200).json({ success: true, data: data });
    } else {
        res.status(500).json({ success: false, message: "Failed to fetch data." });
    }
});

router.get("/artifacts-by-figure", async (req, res) => {
    let { figureID } = req.query;

    const result = await appService.getArtifactsByFigure(figureID);

    if (result !== false) {
        res.status(200).json({ success: true, artifacts: result });
    } else {
        res.status(500).json({ success: false });
    }
});

router.get("/figures-in-selected-events", async (req, res) => {
    let { eventIDs } = req.query;

    eventIDs = eventIDs.split(',');

    eventIDs = eventIDs.map(id => Number(id));

    const result = await appService.figuresInSelectedEvents(eventIDs);

    if (result !== false) {
        res.status(200).json({ success: true, figures: result });
    } else {
        res.status(500).json({ success: false });
    }
});


router.get("/lineage-self-join", async (req, res) => {
    const { figureID } = req.body;
    const result = await appService.lineageSelfJoin(figureID);

    if (result === true) {
        res.status(200).json({ success: true, figures: result });
    } else {
        res.status(500).json({ success: false });
    }
});

router.post("/project-columns", async (req, res) => {
    const { columns } = req.body;
    
    if (!columns || columns.length === 0) {
        return res.status(400).json({ success: false, message: "Please select at least one column." });
    }

    const data = await appService.projectColumns(columns);
    
    if (data === null) {
        return res.status(400).json({ success: false, message: "No valid columns selected." });
    }
    if (data === false) {
        return res.status(500).json({ success: false, message: "Database error running projection." });
    }
    res.json({ success: true, data: data });
});

router.get("/important-movements", async (req, res) => {
    const result = await appService.importantMovements();

    if (result !== false) {
        res.status(200).json({ success: true, rows: result });
    } else {
        res.status(500).json({ success: false, message: "Database query failed for important-movements." });
    }
});


router.get("/geographical-distribution", async (req, res) => {
    const result = await appService.geographicDistribution();

    if (result !== false) {
        res.status(200).json({ success: true, rows: result });
    } else {
        res.status(500).json({ success: false, message: "Database query failed for geographical-distribution." });
    }
});

router.get("/citation/:url", async (req, res) => {
    try {
        const { url } = req.params;
        const citation = await appService.fetchCitation(url);

        if (citation !== false) {
            return res.status(200).json({ success: true, citation });
        }

        return res.status(404).json({ success: false, message: "Citation not found." });
    } catch (err) {
        console.error("GET /citation/:url:", err.message);
        return res.status(500).json({ success: false, message: "Failed to fetch citation." });
    }
});


module.exports = router;