const oracledb = require('oracledb');
const loadEnvFile = require('./utils/envUtil');

const envVariables = loadEnvFile('./.env');

// Database configuration setup. Ensure your .env file has the required database credentials.
const dbConfig = {
    user: envVariables.ORACLE_USER,
    password: envVariables.ORACLE_PASS,
    connectString: `${envVariables.ORACLE_HOST}:${envVariables.ORACLE_PORT}/${envVariables.ORACLE_DBNAME}`,
    poolMin: 1,
    poolMax: 3,
    poolIncrement: 1,
    poolTimeout: 60
};

// initialize connection pool
async function initializeConnectionPool() {
    try {
        await oracledb.createPool(dbConfig);
        console.log('Connection pool started');
    } catch (err) {
        console.error('Initialization error: ' + err.message);
    }
}

async function closePoolAndExit() {
    console.log('\nTerminating');
    try {
        await oracledb.getPool().close(10); // 10 seconds grace period for connections to finish
        console.log('Pool closed');
        process.exit(0);
    } catch (err) {
        console.error(err.message);
        process.exit(1);
    }
}

initializeConnectionPool();

process
    .once('SIGTERM', closePoolAndExit)
    .once('SIGINT', closePoolAndExit);


// ----------------------------------------------------------
// Wrapper to manage OracleDB actions, simplifying connection handling.
async function withOracleDB(action) {
    let connection;
    try {
        connection = await oracledb.getConnection(); // Gets a connection from the default pool 
        return await action(connection);
    } catch (err) {
        console.error(err);
        throw err;
    } finally {
        if (connection) {
            try {
                await connection.close();
            } catch (err) {
                console.error(err);
            }
        }
    }
}


// ----------------------------------------------------------
// Core functions for database operations
// Modify these functions, especially the SQL queries, based on your project's requirements and design.
async function testOracleConnection() {
    return await withOracleDB(async (connection) => {
        return true;
    }).catch(() => {
        return false;
    });
}

async function fetchDemotableFromDb() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute('SELECT * FROM DEMOTABLE');
        return result.rows;
    }).catch(() => {
        return [];
    });
}


async function initiateDemotable() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(`
            CREATE TABLE DEMOTABLE (
                id NUMBER PRIMARY KEY,
                name VARCHAR2(20)
            )
        `);
        return true;
    }).catch(() => {
        return false;
    });
}

async function insertEvent(id, movementid, name, type, startDate, endDate, duration) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `INSERT INTO EVENT (MovementID, EventID, Name, Type, StartDate, EndDate, Duration)
             VALUES (:mov, :ev, :nm, :tp, TO_DATE(:sd, 'YYYY-MM-DD'), TO_DATE(:ed, 'YYYY-MM-DD'), :dur)`,
            {
                mov: movementid,
                ev: id,
                nm: name,
                tp: type,
                sd: startDate,
                ed: endDate,
                dur: duration
            },
            { autoCommit: true }
        );
        return result.rowsAffected > 0;
    });
}



async function insertDemotable(id, name) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `INSERT INTO DEMOTABLE (id, name) VALUES (:id, :name)`,
            [id, name],
            { autoCommit: true }
        );

        return result.rowsAffected && result.rowsAffected > 0;
    }).catch(() => {
        return false;
    });
}

async function updateNameDemotable(oldName, newName) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `UPDATE DEMOTABLE SET name=:newName where name=:oldName`,
            [newName, oldName],
            { autoCommit: true }
        );

        return result.rowsAffected && result.rowsAffected > 0;
    }).catch(() => {
        return false;
    });
}

async function countDemotable() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute('SELECT Count(*) FROM DEMOTABLE');
        return result.rows[0][0];
    }).catch(() => {
        return -1;
    });
}

async function fetchFigures() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute('SELECT * FROM HISTORICALFIGURE');
        return result.rows;
    }).catch(() => {
        return false;
    });
}

async function fetchEvents() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute('SELECT * FROM Event');
        return result.rows;
    }).catch(() => {
        return false;
    });
}

async function fetchFigure(figureID) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT *
            FROM HistoricalFigure hf
            WHERE hf.FigureID = ${figureID}`
        );

        if (result.rows.length !== 1) {
            return false;
        } 

        return result.rows[0];
    }).catch(() => {
        return false;
    });
}

async function fetchEvent(eventID) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT *
            FROM Event e
            WHERE e.EventID = ${eventID}`
        );

        if (result.rows.length !== 1) {
            return false;
        } 

        return result.rows[0];
    }).catch(() => {
        return false;
    });
}

//Oracle does not support ON UPDATE (foreign keys should be updated, we did not)
async function updateEvent(event) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
        `UPDATE Event
        SET MovementID = :movementID,
        Name = :name,
        Type = :type,
        StartDate = TO_DATE(:startDate, 'YYYY-MM-DD'),
        EndDate = TO_DATE(:endDate, 'YYYY-MM-DD'),
        Duration = :duration
        WHERE EventID = :id`,
        {
            movementID: event.movementID,
            name: event.name,
            type: event.type,
            startDate: event.startDate,
            endDate: event.endDate,
            duration: event.duration,
            id: event.eventID
        },
        { autoCommit: true }
    );

        return result.rowsAffected && result.rowsAffected == 1
    }).catch(() => {
        return false;
    });
}

async function deleteEvent(eventID) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `DELETE FROM Event WHERE EventID = :id`,
            [eventID],
            { autoCommit: true }
        );

        return result.rowsAffected && result.rowsAffected > 0;
    }).catch((err) => {
        return false;
    });
}

async function selectFiguresDynamic(filters) {
    return await withOracleDB(async (connection) => {
        let queryString = `SELECT * FROM HistoricalFigure`;
        let bindVars = {};

        if (filters && filters.length > 0) {
            queryString += ` WHERE `;
            
            filters.forEach((filter, index) => {
                const paramName = `val${index}`;
                const logicGate = index === 0 ? "" : ` ${filter.logic} `;
                if (filter.field === "BirthDate" || filter.field === "DeathDate") {
                    queryString += `${logicGate}${filter.field} ${filter.operator} TO_DATE(:${paramName}, 'YYYY-MM-DD')`;
                } else {
                    queryString += `${logicGate}${filter.field} ${filter.operator} :${paramName}`;
                }
                bindVars[paramName] = filter.value;
            });
        }

        const result = await connection.execute(queryString, bindVars);
        return result.rows;
    });
}

async function getMovementsWithMinEvents(minEvents) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT m.MovementID, m.Name, COUNT(e.EventID) AS Total_Events 
             FROM Movement m 
             JOIN Event e ON m.MovementID = e.MovementID 
             GROUP BY m.MovementID 
             HAVING COUNT(e.EventID) >= :minEvents
             ORDER BY Total_Events DESC`,
            [minEvents]
        );
        return result.rows;
    }).catch((err) => {
        console.error(err);
        return false;
    });
}

async function getArtifactsByFigure(figureID) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT hf.FigureID, a.ArtifactID, hf.Name, a.Name, ra.City, ra.Country, ra.Duration, ad.URL
             FROM CreatedBy cb
             JOIN HistoricalFigure hf ON cb.FigureID = hf.FigureID
             JOIN Artifact a ON cb.ArtifactID = a.ArtifactID
             LEFT JOIN ArtifactData ad ON cb.ArtifactID = ad.ArtifactID
             LEFT JOIN RestsAt ra ON cb.ArtifactID = ra.ArtifactID
             WHERE cb.FigureID = ${figureID}`
        );

        return result.rows;
    }).catch(() => {
        return false;
    });
}

async function figuresInSelectedEvents(eventIDs) {
    return await withOracleDB(async (connection) => {

        const result = await connection.execute(
            `SELECT hf.FigureID, hf.Name
             FROM HistoricalFigure hf
             WHERE NOT EXISTS (SELECT e.EventID
                               FROM Event e
                               WHERE EventID IN (${eventIDs.join(',')})
                               MINUS (SELECT p.EventID
                                      FROM ParticipatedIn p
                                      WHERE p.FigureID = hf.FigureID))`,
        );

        return result.rows;
    }).catch(() => {
        return false;
    });
}


// who is mentored by who
async function lineageSelfJoin() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            'SELECT m.Name AS Mentor, a.Name as Apprentice FROM Mentored r JOIN HistoricalFigure m ON r.mentorID = m.figureID JOIN HistoricalFigure a ON a.ApprenticeID = a.figureID');
        return result.rows[0][0];
    }).catch(() => {
        return -1;
    });
}

async function fetchCitation(url) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT Title, Author, CreatedDate
             FROM Citation
             WHERE URL = :url`,
            { url }
        );

        if (!result.rows || result.rows.length !== 1) {
            return false;
        }

        const row = result.rows[0];
        const title = row[0];
        const author = row[1];
        const createdDate = row[2];
        const createdDateStr = createdDate ? new Date(createdDate).toISOString().slice(0, 10) : '';

        return `Title: ${title}\nAuthor: ${author}\nCreated: ${createdDateStr}`;
    }).catch(() => {
        return false;
    });
}




/*
Ben's Queries
*/

const FIGURE_PROJECT_COLUMNS = new Set([
    'FigureID', 'Name', 'BirthDate', 'DeathDate', 'Lifespan', 'Ideology', 'Occupation', 'Nationality'
]);

// projection (whitelist columns to avoid SQL injection). Returns [] on success, null if no valid columns, false on DB error.
async function projectColumns(columns) {
    if (!Array.isArray(columns) || columns.length === 0) {
        return null;
    }
    const safe = columns.filter((c) => FIGURE_PROJECT_COLUMNS.has(c));
    if (safe.length === 0) {
        return null;
    }
    return await withOracleDB(async (connection) => {
        const columnString = safe.join(', ');
        const result = await connection.execute(`SELECT ${columnString} FROM HistoricalFigure`);
        return result.rows;
    }).catch(() => false);
}


// aggregate with group by
async function importantMovements() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            'SELECT m.Name, COUNT(e.EventID) AS Total_Events FROM Movement m JOIN Event e ON m.movementID = e.movementID GROUP BY m.Name ORDER BY Total_Events DESC');
        return result.rows;
    }).catch(() => {
        return false;
    });
}



// nested aggregation with GROUP BY: inner group counts events per location; outer group aggregates per country
async function geographicDistribution() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(`
            SELECT Country, MAX(EventCount) AS MaxEventsAtAnyLocationInCountry
            FROM (
                SELECT l.Country, l.Name, l.City, COUNT(e.EventID) AS EventCount
                FROM Event e
                JOIN LocatedAt l ON e.EventID = l.EventID
                GROUP BY l.Country, l.Name, l.City
            ) AS VenueCounts
            GROUP BY Country
            ORDER BY MaxEventsAtAnyLocationInCountry DESC
        `);
        return result.rows;
    }).catch(() => false);
}

module.exports = {
    testOracleConnection,
    fetchDemotableFromDb,
    initiateDemotable,
    insertDemotable,
    updateNameDemotable,
    countDemotable,
    fetchFigures,
    fetchEvents,
    fetchFigure,
    fetchEvent,
    updateEvent,
    deleteEvent,
    selectFiguresDynamic,
    getMovementsWithMinEvents,
    getArtifactsByFigure,
    figuresInSelectedEvents,
    lineageSelfJoin,
    projectColumns,
    importantMovements,
    geographicDistribution,
    fetchCitation,
    insertEvent
};