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

router.get('/demotable', async (req, res) => {
    const tableContent = await appService.fetchDemotableFromDb();
    res.json({data: tableContent});
});

router.post("/initiate-demotable", async (req, res) => {
    const initiateResult = await appService.initiateDemotable();
    if (initiateResult) {
        res.json({ success: true });
    } else {
        res.status(500).json({ success: false });
    }
});

router.post("/insert-demotable", async (req, res) => {
    const { id, name } = req.body;
    const insertResult = await appService.insertDemotable(id, name);
    if (insertResult) {
        res.json({ success: true });
    } else {
        res.status(500).json({ success: false });
    }
});



router.post("/insert-event", async (req, res) => {
    try {
        const { eventID, movementID, name, type, startDate, endDate, duration } = req.body;
        const insertResult = await appService.insertEvent(
            eventID,
            movementID,
            name,
            type,
            startDate,
            endDate,
            duration
        );
        if (insertResult) {
            res.json({ success: true });
        } else {
            res.status(500).json({ success: false, error: 'No row was inserted.' });
        }
    } catch (err) {
        console.error('POST /insert-event:', err.message);
        res.status(500).json({
            success: false,
            error: err.message || 'Database error during insert.'
        });
    }
});



router.post("/update-name-demotable", async (req, res) => {
    const { oldName, newName } = req.body;
    const updateResult = await appService.updateNameDemotable(oldName, newName);
    if (updateResult) {
        res.json({ success: true });
    } else {
        res.status(500).json({ success: false });
    }
});

router.get('/count-demotable', async (req, res) => {
    const tableCount = await appService.countDemotable();
    if (tableCount >= 0) {
        res.json({ 
            success: true,  
            count: tableCount
        });
    } else {
        res.status(500).json({ 
            success: false, 
            count: tableCount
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
    if (updateResult !== false) {
        res.sendStatus(204);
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
    res.json({ data });
});

router.get('/movements-threshold', async (req, res) => {
    const threshold = parseInt(req.query.threshold) || 1;
    
    const data = await appService.getMovementsWithMinEvents(threshold);
    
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