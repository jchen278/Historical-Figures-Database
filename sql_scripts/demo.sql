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