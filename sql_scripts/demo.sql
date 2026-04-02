--- Reset Tables ---
DROP TABLE ArtifactData;
DROP TABLE MovementData;
DROP TABLE FigureData;
DROP TABLE EventData;
DROP TABLE OrganizationData;
DROP TABLE Mentored;
DROP TABLE MemberOf;
DROP TABLE LocatedAt;
DROP TABLE RestsAt;
DROP TABLE CreatedBy;
DROP TABLE ParticipatedIn;
DROP TABLE Textual;
DROP TABLE PhysicalObject;
DROP TABLE IntellectualIdea;
DROP TABLE EventOutcome;
DROP TABLE Citation;
DROP TABLE Location;
DROP TABLE Organization;
DROP TABLE Artifact;
DROP TABLE Event;
DROP TABLE Movement;
DROP TABLE HistoricalFigure;

--- Entities ---
CREATE TABLE HistoricalFigure (
    FigureID	INTEGER PRIMARY KEY,
    Name		VARCHAR(100) NOT NULL,
    BirthDate	DATE NOT NULL,
    DeathDate	DATE NOT NULL,
    Lifespan	INTEGER NOT NULL,
    Ideology	VARCHAR(100),
    Occupation	VARCHAR(100),
    Nationality	VARCHAR(100)
);

CREATE TABLE Movement( 
	MovementID	INTEGER PRIMARY KEY,
	Name		VARCHAR(100) NOT NULL,
    Type 		VARCHAR(50) NOT NULL,
	StartDate	DATE NOT NULL,
	EndDate	    DATE NOT NULL,
    Duration 	VARCHAR(20) NOT NULL
);

CREATE TABLE Event(
    MovementID	INTEGER NOT NULL,
    EventID	    INTEGER PRIMARY KEY,
    Name		VARCHAR(100) NOT NULL,
    Type		VARCHAR(50) NOT NULL,
    StartDate	DATE NOT NULL,
    EndDate	    DATE NOT NULL,
    Duration 	VARCHAR(20) NOT NULL,
    FOREIGN KEY (MovementID) REFERENCES Movement(MovementID)
);


CREATE TABLE Artifact(
    ArtifactID 		INTEGER PRIMARY KEY,
    Name 		    VARCHAR(100) NOT NULL,
    CreationDate 	DATE NOT NULL,
    Impact 		    VARCHAR(100) NOT NULL
);

CREATE TABLE Organization(
    OrganizationID 	INTEGER PRIMARY KEY, 
    Name 			VARCHAR(100) NOT NULL,
    Type 			VARCHAR(50) NOT NULL,
    FoundedDate 	DATE NOT NULL
);

CREATE TABLE Location(
    Name		VARCHAR(100),
    City		VARCHAR(100),
    Country	    VARCHAR(100),
    Type		VARCHAR(50) NOT NULL,
    PRIMARY KEY (Name, City, Country)
);

CREATE TABLE Citation(
    URL 		VARCHAR(2048) PRIMARY KEY,
    Title 		VARCHAR(255) NOT NULL,
    Author 	    VARCHAR(255) NOT NULL,
    CreatedDate DATE NOT NULL
);

--- Subtypes ---
CREATE TABLE EventOutcome(
    EventID INTEGER,
    Type    VARCHAR(50),
    Summary VARCHAR(1000) NOT NULL,
    Impact	VARCHAR(50) NOT NULL,
    PRIMARY KEY (EventID, Type),
    FOREIGN KEY (EventID) REFERENCES Event(EventID)
        ON DELETE CASCADE
);

CREATE TABLE IntellectualIdea(
    ArtifactID	INTEGER PRIMARY KEY,
    Type		VARCHAR(50) NOT NULL,
    Field	    VARCHAR(50) NOT NULL,
    Scope		VARCHAR(100) NOT NULL,
    FOREIGN KEY (ArtifactID) REFERENCES Artifact(ArtifactID)
        ON DELETE CASCADE
);

CREATE TABLE PhysicalObject(
    ArtifactID	INTEGER PRIMARY KEY,
    Materials	VARCHAR(50) NOT NULL,
    Dimensions	VARCHAR(50) NOT NULL,
    Weight	    FLOAT NOT NULL,
    FOREIGN KEY (ArtifactID) REFERENCES Artifact(ArtifactID)
        ON DELETE CASCADE
);

CREATE TABLE Textual(
    ArtifactID	INTEGER PRIMARY KEY,
    Type		VARCHAR(50) NOT NULL,
    LegalStatus	VARCHAR(50) NOT NULL,
    Language	VARCHAR(50) NOT NULL,
    FOREIGN KEY (ArtifactID) REFERENCES Artifact(ArtifactID)
        ON DELETE CASCADE
);

--- Relationships ---
CREATE TABLE ParticipatedIn(
    EventID	    INTEGER,
    FigureID    INTEGER,
    Role	    VARCHAR(100) NOT NULL,
    PRIMARY KEY (EventID, FigureID),
    FOREIGN KEY (EventID) REFERENCES Event(EventID)
        ON DELETE CASCADE,
    FOREIGN KEY (FigureID) REFERENCES HistoricalFigure(FigureID)
        ON DELETE CASCADE
);

CREATE TABLE CreatedBy(
    ArtifactID	INTEGER,
    FigureID	INTEGER,
    Role		VARCHAR(100) NOT NULL,
    PRIMARY KEY (ArtifactID, FigureID),
    FOREIGN KEY (ArtifactID) REFERENCES Artifact(ArtifactID)
        ON DELETE CASCADE,
	FOREIGN KEY (FigureID) REFERENCES HistoricalFigure(FigureID)
		ON DELETE CASCADE
);

CREATE TABLE RestsAt(
	ArtifactID	INTEGER,
    Name		VARCHAR(100),
    City		VARCHAR(100),
    Country	    VARCHAR(100),
    StartDate	DATE NOT NULL,
    EndDate	    DATE NOT NULL,
    Duration 	VARCHAR(20) NOT NULL,
    PRIMARY KEY (ArtifactID, Name, City, Country),
    FOREIGN KEY (ArtifactID) REFERENCES Artifact(ArtifactID)
	    ON DELETE CASCADE,
	FOREIGN KEY (Name, City, Country) REFERENCES Location(Name, City, Country)
        ON DELETE CASCADE
);

CREATE TABLE LocatedAt(
	EventID	INTEGER,
    Name	VARCHAR (100),
    City	VARCHAR (100),
    Country	VARCHAR (100),
    PRIMARY KEY (EventID, Name, City, Country),
    FOREIGN KEY (EventID) REFERENCES Event(EventID)
	    ON DELETE CASCADE,
	FOREIGN KEY (Name, City, Country) REFERENCES Location(Name, City, Country)
        ON DELETE CASCADE
);

CREATE TABLE MemberOf(
	FigureID		INTEGER,
    OrganizationID	INTEGER,
    Role 			VARCHAR(100) NOT NULL,
    PRIMARY KEY (FigureID, OrganizationID),
    FOREIGN KEY (FigureID) REFERENCES HistoricalFigure(FigureID)
	    ON DELETE CASCADE,
	FOREIGN KEY (OrganizationID) REFERENCES Organization(OrganizationID)
        ON DELETE CASCADE
);

CREATE TABLE Mentored(
	MentorID		INTEGER,
    ApprenticeID	INTEGER,
    PRIMARY KEY (MentorID, ApprenticeID),
    FOREIGN KEY (MentorID) REFERENCES HistoricalFigure(FigureID)
	    ON DELETE CASCADE,
	FOREIGN KEY (ApprenticeID) REFERENCES HistoricalFigure(FigureID)
        ON DELETE CASCADE
);

--- Citation Data ---
CREATE TABLE OrganizationData(
	URL			    VARCHAR(2048),
    OrganizationID	INTEGER,
    Data			VARCHAR(2000) NOT NULL,
    PRIMARY KEY (URL, OrganizationID),
    FOREIGN KEY (URL) REFERENCES Citation(URL),
	FOREIGN KEY (OrganizationID) REFERENCES Organization(OrganizationID)
        ON DELETE CASCADE
);

CREATE TABLE EventData(
	URL		VARCHAR(2048),
    EventID	INTEGER,
    Data		VARCHAR(2000) NOT NULL,
    PRIMARY KEY (URL, EventID),
    FOREIGN KEY (URL) REFERENCES Citation(URL),
	FOREIGN KEY (EventID) REFERENCES Event(EventID)
        ON DELETE CASCADE
);

CREATE TABLE FigureData(
	URL		VARCHAR(2048),
    FigureID	INTEGER,
    Data		VARCHAR(2000) NOT NULL,
    PRIMARY KEY (URL, FigureID),
    FOREIGN KEY (URL) REFERENCES Citation(URL),
	FOREIGN KEY (FigureID) REFERENCES HistoricalFigure(FigureID)
        ON DELETE CASCADE
);

CREATE TABLE MovementData(
	URL		    VARCHAR(2048),
    MovementID	INTEGER,
    Data		VARCHAR(2000) NOT NULL,
    PRIMARY KEY (URL, MovementID),
    FOREIGN KEY (URL) REFERENCES Citation(URL),
	FOREIGN KEY (MovementID) REFERENCES Movement(MovementID)
        ON DELETE CASCADE
);

CREATE TABLE ArtifactData(
	URL		    VARCHAR(2048),
    ArtifactID	INTEGER,
    Data		VARCHAR(2000) NOT NULL,
    PRIMARY KEY (URL, ArtifactID),
    FOREIGN KEY (URL) REFERENCES Citation(URL),
	FOREIGN KEY (ArtifactID) REFERENCES Artifact(ArtifactID)
        ON DELETE CASCADE
);

-- Insert statements values are not all informationally accurate and are just for testing purposes.

-- Insert statements values are not all informationally accurate and are just for testing purposes.

INSERT INTO HistoricalFigure VALUES (1, 'Isaac Newton', DATE '1642-12-25', DATE '1727-03-20', 84, 'Natural Philosophy', 'Physicist', 'English');
INSERT INTO HistoricalFigure VALUES (2, 'Albert Einstein', DATE '1879-03-14', DATE '1955-04-18', 76, 'Socialism', 'Theoretical Physicist', 'German');
INSERT INTO HistoricalFigure VALUES (3, 'Thomas Edison', DATE '1847-02-11', DATE '1931-10-18', 84, 'Empiricism', 'Inventor', 'American');
INSERT INTO HistoricalFigure VALUES (4, 'Leonardo da Vinci', DATE '1452-04-15', DATE '1519-05-02', 67, 'Humanism', 'Polymath', 'Italian');
INSERT INTO HistoricalFigure VALUES (5, 'William Shakespeare', DATE '1564-04-26', DATE '1616-04-23', 51, 'English Renaissance', 'Playwright', 'English');
INSERT INTO HistoricalFigure VALUES (6, 'Marie Curie', DATE '1867-11-07', DATE '1934-07-04', 66, 'Scientific Method', 'Physicist', 'Polish');
INSERT INTO HistoricalFigure VALUES (7, 'Nikola Tesla', DATE '1856-07-10', DATE '1943-01-07', 86, 'Innovation', 'Inventor', 'Serbian-American');
INSERT INTO HistoricalFigure VALUES (8, 'Galileo Galilei', DATE '1564-02-15', DATE '1642-01-08', 77, 'Heliocentrism', 'Astronomer', 'Italian');

--- Movements ---
INSERT INTO Movement VALUES (1, 'Scientific Revolution', 'Intellectual', DATE '1760-01-01', DATE '1980-12-31', '220 years');
INSERT INTO Movement VALUES (2, 'Modern Physics', 'Intellectual', DATE '1760-01-01', DATE '1980-12-31', '220 years');
INSERT INTO Movement VALUES (3, 'Industrial Revolution', 'Technological', DATE '1760-01-01', DATE '1980-12-31', '220 years');
INSERT INTO Movement VALUES (4, 'Renaissance', 'Artistic', DATE '1760-01-01', DATE '1980-12-31', '220 years');
INSERT INTO Movement VALUES (5, 'Elizabethan Era', 'Literary', DATE '1760-01-01', DATE '1980-12-31', '220 years');
INSERT INTO Movement VALUES (6, 'Enlightenment', 'Intellectual', DATE '1715-01-01', DATE '1789-07-14', '74 years');
INSERT INTO Movement VALUES (7, 'Romanticism', 'Artistic', DATE '1800-01-01', DATE '1850-12-31', '50 years');

--- Events ---
INSERT INTO Event VALUES (1, 1, 'Discovery of Laws of Motion', 'Scientific', DATE '1919-05-26', DATE '1920-03-03', '9 months');
INSERT INTO Event VALUES (1, 2, 'Principia Mathematica Published', 'Scientific', DATE '1920-03-02', DATE '1920-03-03', '1 day');
INSERT INTO Event VALUES (3, 3, 'First Public Demonstration of the Light Bulb', 'Technological', DATE '1920-03-02', DATE '1920-03-03', '1 day');
INSERT INTO Event VALUES (4, 4, 'Painting of Mona Lisa', 'Artistic', DATE '1919-05-26', DATE '1920-03-03', '9 months');
INSERT INTO Event VALUES (4, 5, 'Painting of The Last Supper', 'Artistic', DATE '1919-05-26', DATE '1920-03-03', '9 months');


--- Artifacts ---
INSERT INTO Artifact VALUES (1, 'Mona Lisa', DATE '1920-03-03', 'Iconic Painting');
INSERT INTO Artifact VALUES (2, 'The Last Supper', DATE '1920-03-03', 'Iconic Painting');
INSERT INTO Artifact VALUES (3, 'Light Bulb', DATE '1920-03-03', 'Iconic Invention');
INSERT INTO Artifact VALUES (4, 'Phonograph', DATE '1920-03-03', 'Iconic Invention');
INSERT INTO Artifact VALUES (5, 'Electric Pen', DATE '1920-03-03', 'Iconic Invention');
INSERT INTO Artifact VALUES (6, 'Theory of Relativity', DATE '1920-03-03', 'Iconic Theory');
INSERT INTO Artifact VALUES (7, 'Quantum Theory of Light', DATE '1920-03-03', 'Iconic Theory');
INSERT INTO Artifact VALUES (8, 'First Law of Motion', DATE '1920-03-03', 'Iconic Law');
INSERT INTO Artifact VALUES (9, 'Second Law of Motion', DATE '1920-03-03', 'Iconic Law');
INSERT INTO Artifact VALUES (10, 'Third Law of Motion', DATE '1920-03-03', 'Iconic Law');
INSERT INTO Artifact VALUES (11, 'Hamlet', DATE '1920-03-03', 'Iconic play');
INSERT INTO Artifact VALUES (12, 'Macbeth', DATE '1920-03-03', 'Iconic play');
INSERT INTO Artifact VALUES (13, 'Romeo and Juliet', DATE '1920-03-03', 'Iconic play');
INSERT INTO Artifact VALUES (14, 'King Lear', DATE '1920-03-03', 'Iconic play');
INSERT INTO Artifact VALUES (15, 'Othello', DATE '1920-03-03', 'Iconic play');
INSERT INTO Artifact VALUES (16, 'Radioactivity Research Notes', DATE '1898-07-01', 'Discovery of Polonium');
INSERT INTO Artifact VALUES (17, 'Sidereus Nuncius', DATE '1610-03-13', 'Astronomical Treatise');
INSERT INTO Artifact VALUES (18, 'Tesla Coil Prototype', DATE '1891-05-20', 'High-frequency Transformer');
INSERT INTO Artifact VALUES (19, 'On the Origin of Species', DATE '1859-11-24', 'Foundational Biology Text');
INSERT INTO Artifact VALUES (20, 'Analytical Engine Notes', DATE '1842-01-01', 'First Computer Algorithm');

--- Organizations ---
INSERT INTO Organization VALUES (1, 'The Royal Society', 'Scientific', DATE '1760-01-01');
INSERT INTO Organization VALUES (2, 'Prussian Academy of Sciences', 'Scientific', DATE '1760-01-01');
INSERT INTO Organization VALUES (3, 'German Academy of Sciences', 'Scientific', DATE '1760-01-01');
INSERT INTO Organization VALUES (4, 'Menlo Park', 'Technological', DATE '1760-01-01');
INSERT INTO Organization VALUES (5, 'Kings Men Theatre Company', 'Theatre Company', DATE '1760-01-01');
INSERT INTO Organization VALUES (6, 'Sorbonne University', 'Educational', DATE '1257-01-01');
INSERT INTO Organization VALUES (7, 'Tesla Electric Light Co', 'Industrial', DATE '1884-12-01');
INSERT INTO Organization VALUES (8, 'Accademia dei Lincei', 'Scientific', DATE '1603-08-17');

--- Locations ---
INSERT INTO Location VALUES ('Florence', 'Florence', 'Italy', 'Cultural / Artistic Center');
INSERT INTO Location VALUES ('Santa Maria delle Grazie', 'Milan', 'Italy', 'Church / Museum');
INSERT INTO Location VALUES ('Louvre Museum', 'Paris', 'France', 'Art Gallery');
INSERT INTO Location VALUES ('Menlo Park Laboratory', 'Menlo Park', 'USA', 'Research Laboratory');
INSERT INTO Location VALUES ('Globe Theatre', 'London', 'England', 'Museum');
INSERT INTO Location VALUES ('Cambridge University', 'Cambridge', 'England', 'University');
INSERT INTO Location VALUES ('Panthéon', 'Paris', 'France', 'Mausoleum');
INSERT INTO Location VALUES ('Galileo Museum', 'Florence', 'Italy', 'Museum');
INSERT INTO Location VALUES ('Down House', 'Kent', 'UK', 'Historic House');

--- Citations ---
INSERT INTO Citation VALUES ('https://en.wikipedia.org/wiki/Mona_Lisa', 'Mona Lisa', 'Fred Jones', DATE '2020-08-17');
INSERT INTO Citation VALUES ('https://en.wikipedia.org/wiki/Theory_of_relativity', 'Theory of relativity', 'Bobby Fisher', DATE '2020-08-17');
INSERT INTO Citation VALUES ('https://en.wikipedia.org/wiki/Newtons_laws_of_motion', 'Newtons laws of motion', 'Marry Janes', DATE '2020-08-17');
INSERT INTO Citation VALUES ('https://en.wikipedia.org/wiki/Phonograph', 'Phonograph', 'John Smith', DATE '2020-08-17');
INSERT INTO Citation VALUES ('https://en.wikipedia.org/wiki/Hamlet', 'Hamlet', 'Blake Johnson', DATE '2020-08-17');

--- EventOutcome ---
INSERT INTO EventOutcome VALUES (1,'Scientific Breakthrough','The event resulted in a major scientific breakthrough','High');
INSERT INTO EventOutcome VALUES (2,'Scientific Publication','The event resulted in a significant scientific publication','High');
INSERT INTO EventOutcome VALUES (3,'Technological Innovation','The event resulted in a major technological innovation','High');
INSERT INTO EventOutcome VALUES (4,'Iconic Artwork','The event resulted in an iconic artwork','High');
INSERT INTO EventOutcome VALUES (5,'Iconic Artwork','The event resulted in an iconic artwork','High');

--- IntellectualIdea ---
INSERT INTO IntellectualIdea VALUES (6, 'Theory', 'Physics', 'Universal theory of relativity');
INSERT INTO IntellectualIdea VALUES (7, 'Theory', 'Physics', 'Quantum theory of light');
INSERT INTO IntellectualIdea VALUES (8, 'Law', 'Physics', 'First law of motion');
INSERT INTO IntellectualIdea VALUES (9, 'Law', 'Physics', 'Second law of motion');
INSERT INTO IntellectualIdea VALUES (10, 'Law', 'Physics', 'Third law of motion');
INSERT INTO IntellectualIdea VALUES (11, 'Theory', 'Physics', 'Radioactivity');
INSERT INTO IntellectualIdea VALUES (12, 'Theory', 'Biology', 'Natural Selection');

--- PhysicalObject ---
INSERT INTO PhysicalObject VALUES (1, 'Canvas', '400x200 cm', 10);
INSERT INTO PhysicalObject VALUES (2, 'Canvas', '400x200 cm', 10);
INSERT INTO PhysicalObject VALUES (3, 'Glass and metal', '18x8x3 cm', 10);
INSERT INTO PhysicalObject VALUES (4, 'Metal and wood', '40x40x40 cm', 10);
INSERT INTO PhysicalObject VALUES (5, 'Metal and wood', '40x40x40 cm', 10);
INSERT INTO PhysicalObject VALUES (18, 'Copper, Glass, Wood', '2x1x1 meters', 50.0);

--- Textual ---
INSERT INTO Textual VALUES (11, 'Play', 'Non-Legally Binding', 'English');
INSERT INTO Textual VALUES (12, 'Play', 'Non-Legally Binding', 'English');
INSERT INTO Textual VALUES (13, 'Play', 'Non-Legally Binding', 'English');
INSERT INTO Textual VALUES (14, 'Play', 'Non-Legally Binding', 'English');
INSERT INTO Textual VALUES (15, 'Play', 'Non-Legally Binding', 'English');
INSERT INTO Textual VALUES (16, 'Lab Notes', 'Public Domain', 'French');
INSERT INTO Textual VALUES (17, 'Book', 'Public Domain', 'Latin');
INSERT INTO Textual VALUES (19, 'Book', 'Copyright Expired', 'English');
INSERT INTO Textual VALUES (20, 'Scientific Paper', 'Public Domain', 'English');

--- ParticipatedIn ---
INSERT INTO ParticipatedIn VALUES (1, 1, 'Discoverer');
INSERT INTO ParticipatedIn VALUES (2, 1, 'Author');
INSERT INTO ParticipatedIn VALUES (3, 3, 'Inventor');
INSERT INTO ParticipatedIn VALUES (4, 4, 'Painter');
INSERT INTO ParticipatedIn VALUES (5, 4, 'Painter');

--- CreatedBy ---
INSERT INTO CreatedBy VALUES (1, 4, 'Painter');
INSERT INTO CreatedBy VALUES (3, 3, 'Inventor');
INSERT INTO CreatedBy VALUES (6, 2, 'Physicist');
INSERT INTO CreatedBy VALUES (8, 1, 'Physicist');
INSERT INTO CreatedBy VALUES (11, 5, 'Playwright');

--- RestsAt ---
INSERT INTO RestsAt VALUES (1, 'Louvre Museum', 'Paris', 'France', DATE '1920-03-03', DATE '9999-12-31', 'Ongoing');
INSERT INTO RestsAt VALUES (11, 'Globe Theatre', 'London', 'England', DATE '1920-03-03', DATE '9999-12-31', 'Ongoing');
INSERT INTO RestsAt VALUES (12, 'Globe Theatre', 'London', 'England', DATE '1920-03-03', DATE '9999-12-31', 'Ongoing');
INSERT INTO RestsAt VALUES (13, 'Globe Theatre', 'London', 'England', DATE '1920-03-03', DATE '9999-12-31', 'Ongoing');
INSERT INTO RestsAt VALUES (14, 'Globe Theatre', 'London', 'England', DATE '1920-03-03', DATE '9999-12-31', 'Ongoing');

--- LocatedAt ---
INSERT INTO LocatedAt VALUES (1, 'Cambridge University', 'Cambridge', 'England');
INSERT INTO LocatedAt VALUES (2, 'Cambridge University', 'Cambridge', 'England');
INSERT INTO LocatedAt VALUES (3, 'Menlo Park Laboratory', 'Menlo Park', 'USA');
INSERT INTO LocatedAt VALUES (4, 'Florence', 'Florence', 'Italy');
INSERT INTO LocatedAt VALUES (5, 'Santa Maria delle Grazie', 'Milan', 'Italy');

--- MemberOf ---
INSERT INTO MemberOf VALUES (1, 1, 'Member');
INSERT INTO MemberOf VALUES (2, 2, 'Member');
INSERT INTO MemberOf VALUES (3, 3, 'Founder');
INSERT INTO MemberOf VALUES (4, 4, 'Member');
INSERT INTO MemberOf VALUES (5, 5, 'Playwright');

--- Mentored relationships ---
INSERT INTO Mentored VALUES (1, 2);
INSERT INTO Mentored VALUES (1, 3);
INSERT INTO Mentored VALUES (1, 4);
INSERT INTO Mentored VALUES (2, 3);
INSERT INTO Mentored VALUES (3, 5);

--- OrganizationData ---
INSERT INTO OrganizationData VALUES ('https://en.wikipedia.org/wiki/Newtons_laws_of_motion', 1, 'Information on The Royal Society');
INSERT INTO OrganizationData VALUES ('https://en.wikipedia.org/wiki/Theory_of_relativity', 2, 'Information on the Prussian Academy of Sciences');
INSERT INTO OrganizationData VALUES ('https://en.wikipedia.org/wiki/Theory_of_relativity', 3, 'Information on the German Academy of Sciences');
INSERT INTO OrganizationData VALUES ('https://en.wikipedia.org/wiki/Phonograph', 4, 'Information on the Menlo Park');
INSERT INTO OrganizationData VALUES ('https://en.wikipedia.org/wiki/Hamlet', 5, 'Information on the Kings Men Theatre Company');

--- EventData ---
INSERT INTO EventData VALUES ('https://en.wikipedia.org/wiki/Newtons_laws_of_motion', 1, 'Information on the Discovery of Laws of Motion');
INSERT INTO EventData VALUES ('https://en.wikipedia.org/wiki/Newtons_laws_of_motion', 2, 'Information on the Publication of Principia Mathematica');
INSERT INTO EventData VALUES ('https://en.wikipedia.org/wiki/Phonograph', 3, 'Information on Edison’s public demonstration of the Phonograph');
INSERT INTO EventData VALUES ('https://en.wikipedia.org/wiki/Mona_Lisa', 4, 'Information on the Creation of the Mona Lisa');
INSERT INTO EventData VALUES ('https://en.wikipedia.org/wiki/Mona_Lisa', 5, 'Information on The Last Supper');

--- FigureData ---
INSERT INTO FigureData VALUES ('https://en.wikipedia.org/wiki/Mona_Lisa', 4, 'Biography of Leonardo da Vinci.');
INSERT INTO FigureData VALUES ('https://en.wikipedia.org/wiki/Theory_of_relativity', 2, 'Biography of Albert Einstein.');
INSERT INTO FigureData VALUES ('https://en.wikipedia.org/wiki/Newtons_laws_of_motion', 1, 'Biography of Isaac Newton.');
INSERT INTO FigureData VALUES ('https://en.wikipedia.org/wiki/Phonograph', 3, 'Biography of Thomas Edison.');
INSERT INTO FigureData VALUES ('https://en.wikipedia.org/wiki/Hamlet', 5, 'Biography of William Shakespeare.');

--- ArtifactData ---
INSERT INTO ArtifactData VALUES ('https://en.wikipedia.org/wiki/Mona_Lisa', 1, 'Information on the Mona Lisa.');
INSERT INTO ArtifactData VALUES ('https://en.wikipedia.org/wiki/Theory_of_relativity', 6, 'Information on the Einsteins Theory of Relativity.');
INSERT INTO ArtifactData VALUES ('https://en.wikipedia.org/wiki/Newtons_laws_of_motion', 8, 'Information on the Newtons First Law of Motion.');
INSERT INTO ArtifactData VALUES ('https://en.wikipedia.org/wiki/Phonograph', 4, 'Information on the Phonograph invention.');
INSERT INTO ArtifactData VALUES ('https://en.wikipedia.org/wiki/Hamlet', 11, 'Information on the Hamlet play.');

--- MovementData ---
INSERT INTO MovementData VALUES ('https://en.wikipedia.org/wiki/Newtons_laws_of_motion', 1, 'Information on the Scientific Revolution.');
INSERT INTO MovementData VALUES ('https://en.wikipedia.org/wiki/Theory_of_relativity', 2, 'Information on the Modern Physics.');
INSERT INTO MovementData VALUES ('https://en.wikipedia.org/wiki/Phonograph', 3, 'Information on the Industrial Revolution.');
INSERT INTO MovementData VALUES ('https://en.wikipedia.org/wiki/Mona_Lisa', 4, 'Information on the Renaissance.');
INSERT INTO MovementData VALUES ('https://en.wikipedia.org/wiki/Hamlet', 5, 'Information on the Elizabethan Era.');

-- ------------------------------------------------------------
-- Additional test data (more rows for frontend queries)
-- ------------------------------------------------------------

--- More HistoricalFigure ---
INSERT INTO HistoricalFigure VALUES (9, 'Ada Lovelace', DATE '1815-12-10', DATE '1852-11-27', 37, 'Analytical Engines', 'Mathematician', 'English');
INSERT INTO HistoricalFigure VALUES (10, 'Charles Darwin', DATE '1809-02-12', DATE '1882-04-19', 73, 'Evolution', 'Naturalist', 'British');
INSERT INTO HistoricalFigure VALUES (11, 'Gregor Mendel', DATE '1822-07-20', DATE '1884-01-06', 61, 'Genetics', 'Scientist', 'Austrian');
INSERT INTO HistoricalFigure VALUES (12, 'Nicolaus Copernicus', DATE '1473-02-19', DATE '1543-05-24', 70, 'Heliocentrism', 'Astronomer', 'Polish');
INSERT INTO HistoricalFigure VALUES (13, 'Louis Pasteur', DATE '1822-12-27', DATE '1895-09-28', 72, 'Germ Theory', 'Microbiologist', 'French');
INSERT INTO HistoricalFigure VALUES (14, 'Isaac Asimov', DATE '1920-01-02', DATE '1992-04-06', 72, 'Science Fiction', 'Writer', 'American');
INSERT INTO HistoricalFigure VALUES (15, 'Rachel Carson', DATE '1907-05-27', DATE '1964-04-14', 56, 'Environmentalism', 'Marine Biologist', 'American');
INSERT INTO HistoricalFigure VALUES (16, 'Alan Turing', DATE '1912-06-23', DATE '1954-06-07', 41, 'Computation', 'Computer Scientist', 'British');

--- More Citations (used by “View Citation”) ---
INSERT INTO Citation VALUES ('https://en.wikipedia.org/wiki/Ada_Lovelace', 'Ada Lovelace', 'Charles Smith', DATE '2020-08-18');
INSERT INTO Citation VALUES ('https://en.wikipedia.org/wiki/Charles_Darwin', 'Charles Darwin', 'Jane Doe', DATE '2020-08-18');
INSERT INTO Citation VALUES ('https://en.wikipedia.org/wiki/Gregor_Mendel', 'Gregor Mendel', 'Robert Johnson', DATE '2020-08-18');
INSERT INTO Citation VALUES ('https://en.wikipedia.org/wiki/Louis_Pasteur', 'Louis Pasteur', 'Emily White', DATE '2020-08-18');
INSERT INTO Citation VALUES ('https://en.wikipedia.org/wiki/Alan_Turing', 'Alan Turing', 'Michael Brown', DATE '2020-08-18');

--- More Movements ---
INSERT INTO Movement VALUES (8, 'Germ Theory', 'Scientific', DATE '1870-01-01', DATE '1910-12-31', '40 years');
INSERT INTO Movement VALUES (9, 'Revolutionary Computing', 'Technological', DATE '1930-01-01', DATE '1960-12-31', '30 years');
INSERT INTO Movement VALUES (10, 'Evolutionary Studies', 'Biological', DATE '1850-01-01', DATE '1900-12-31', '50 years');

--- More Events ---
INSERT INTO Event VALUES (8, 6, 'Pasteur Advances Germ Theory', 'Scientific', DATE '1880-01-01', DATE '1881-12-31', '2 years');
INSERT INTO Event VALUES (9, 7, 'Turing Machine Proposal', 'Scientific', DATE '1936-01-01', DATE '1937-12-31', '2 years');
INSERT INTO Event VALUES (10, 8, 'On the Origin of Species Publication', 'Scientific', DATE '1859-11-24', DATE '1859-11-24', '1 day');
INSERT INTO Event VALUES (9, 9, 'Lovelace Algorithm Notes', 'Technological', DATE '1843-01-01', DATE '1843-12-31', '1 year');
INSERT INTO Event VALUES (10, 10, 'Mendel’s Laws Discussion', 'Scientific', DATE '1865-01-01', DATE '1866-12-31', '2 years');
INSERT INTO Event VALUES (8, 11, 'Statistical Testing Methods', 'Scientific', DATE '1889-01-01', DATE '1891-12-31', '3 years');
INSERT INTO Event VALUES (9, 12, 'Computing Breakthrough Demonstration', 'Technological', DATE '1950-01-01', DATE '1951-12-31', '2 years');

--- LocatedAt (reuse existing Location rows) ---
INSERT INTO LocatedAt VALUES (6, 'Menlo Park Laboratory', 'Menlo Park', 'USA');
INSERT INTO LocatedAt VALUES (7, 'Cambridge University', 'Cambridge', 'England');
INSERT INTO LocatedAt VALUES (8, 'Louvre Museum', 'Paris', 'France');
INSERT INTO LocatedAt VALUES (9, 'Globe Theatre', 'London', 'England');
INSERT INTO LocatedAt VALUES (10, 'Panthéon', 'Paris', 'France');
INSERT INTO LocatedAt VALUES (11, 'Down House', 'Kent', 'UK');
INSERT INTO LocatedAt VALUES (12, 'Galileo Museum', 'Florence', 'Italy');

--- ParticipatedIn (new event ↔ figure pairs) ---
INSERT INTO ParticipatedIn VALUES (6, 13, 'Author');
INSERT INTO ParticipatedIn VALUES (6, 10, 'Reviewer');
INSERT INTO ParticipatedIn VALUES (7, 16, 'Author');
INSERT INTO ParticipatedIn VALUES (7, 9, 'Collaborator');
INSERT INTO ParticipatedIn VALUES (8, 10, 'Author');
INSERT INTO ParticipatedIn VALUES (8, 11, 'Contributor');
INSERT INTO ParticipatedIn VALUES (9, 9, 'Author');
INSERT INTO ParticipatedIn VALUES (9, 16, 'Reviewer');
INSERT INTO ParticipatedIn VALUES (10, 11, 'Author');
INSERT INTO ParticipatedIn VALUES (10, 10, 'Support');
INSERT INTO ParticipatedIn VALUES (11, 15, 'Contributor');
INSERT INTO ParticipatedIn VALUES (11, 14, 'Reviewer');
INSERT INTO ParticipatedIn VALUES (12, 16, 'Author');
INSERT INTO ParticipatedIn VALUES (12, 12, 'Collaborator');

--- CreatedBy (new figures linked to existing artifacts) ---
INSERT INTO CreatedBy VALUES (11, 9, 'Mathematician');
INSERT INTO CreatedBy VALUES (1, 10, 'Naturalist');
INSERT INTO CreatedBy VALUES (12, 11, 'Geneticist');
INSERT INTO CreatedBy VALUES (13, 13, 'Microbiologist');
INSERT INTO CreatedBy VALUES (14, 15, 'Ecologist');
INSERT INTO CreatedBy VALUES (4, 16, 'Computer Scientist');

--- Mentored relationships (more rows) ---
INSERT INTO Mentored VALUES (9, 16);
INSERT INTO Mentored VALUES (10, 11);
INSERT INTO Mentored VALUES (12, 13);
INSERT INTO Mentored VALUES (14, 15);

--- MemberOf (more rows) ---
INSERT INTO MemberOf VALUES (9, 6, 'Member');
INSERT INTO MemberOf VALUES (10, 7, 'Member');
INSERT INTO MemberOf VALUES (11, 8, 'Member');
INSERT INTO MemberOf VALUES (12, 1, 'Member');
INSERT INTO MemberOf VALUES (13, 4, 'Member');
INSERT INTO MemberOf VALUES (14, 2, 'Member');
INSERT INTO MemberOf VALUES (15, 3, 'Member');
INSERT INTO MemberOf VALUES (16, 5, 'Member');