CREATE TABLE FigureLifespan(
	BirthDate	DATE,
    DeathDate	DATE,
    Lifespan	INTEGER NOT NULL,
    PRIMARY KEY (BirthDate, DeathDate)
);

CREATE TABLE HistoricalFigure (
 	FigureID	INTEGER PRIMARY KEY,
    Name		VARCHAR(100)  NOT NULL,
	BirthDate	DATE NOT NULL,
    DeathDate	DATE NOT NULL,
    Ideology	VARCHAR(100),
    Occupation	VARCHAR(100),
    Nationality	VARCHAR(100),
    FOREIGN KEY (BirthDate, DeathDate) REFERENCES FigureLifespan(BirthDate, DeathDate)
);

CREATE TABLE EventType(
    Name	 	VARCHAR(100) PRIMARY KEY,
    Type		VARCHAR(50) NOT NULL
);

CREATE TABLE EventDuration(
	StartDate	DATE,
    EndDate 	DATE,
    Duration 	VARCHAR(20) NOT NULL,
    PRIMARY KEY (StartDate, EndDate)
);

CREATE TABLE Event(
	MovementID	INTEGER NOT NULL,
 	EventID	INTEGER PRIMARY KEY,
    Name		VARCHAR(100) NOT NULL,
	StartDate	DATE NOT NULL,
    EndDate	DATE NOT NULL,
    FOREIGN KEY (MovementID) REFERENCES Movement(MovementID)
    ON UPDATE CASCADE,
    FOREIGN KEY (StartDate, EndDate) REFERENCES EventDuration(StartDate, EndDate),
    FOREIGN KEY (Name) REFERENCES EventType(Name)
);

CREATE TABLE Artifact(
    ArtifactID 		INTEGER PRIMARY KEY,
    Name 		VARCHAR(100) NOT NULL,
    CreationDate 	DATE NOT NULL,
    Impact 		VARCHAR(100) NOT NULL
);

CREATE TABLE OrganizationType(
    Name 			VARCHAR(100) PRIMARY KEY,
    Type 			VARCHAR(50) NOT NULL
);

CREATE TABLE Organization(
    OrganizationID 	INTEGER PRIMARY KEY, 
    Name 			VARCHAR(100) NOT NULL,
    FoundedDate 	DATE NOT NULL,
    FOREIGN KEY (Name) REFERENCES OrganizationType(Name)
);

CREATE TABLE MovementType(
	Name		VARCHAR(100) PRIMARY KEY,
	Type 		VARCHAR(50) NOT NULL
);

CREATE TABLE MovementDuration(
	StartDate	DATE,
	EndDate 	DATE,
	Duration 	VARCHAR(20) NOT NULL,
	PRIMARY KEY (StartDate, EndDate)
);

CREATE TABLE Movement( 
	MovementID	INTEGER PRIMARY KEY,
	Name		VARCHAR(100) NOT NULL,
	StartDate	DATE NOT NULL,
	EndDate	DATE NOT NULL,
	FOREIGN KEY (Name) REFERENCES MovementType(Name),
	FOREIGN KEY (StartDate, EndDate) REFERENCES MovementDuration(StartDate, EndDate)
);

CREATE TABLE LocationType(
    Name		VARCHAR(100) PRIMARY KEY,
    Type		VARCHAR(50) NOT NULL
);

CREATE TABLE Location(
    Name		VARCHAR(100),
	City		VARCHAR(100),
	Country	VARCHAR(100),
    PRIMARY KEY (Name, City, Country),
    FOREIGN KEY (Name) REFERENCES LocationType(Name)
);

CREATE TABLE Citation(
	URL 		VARCHAR(2048) PRIMARY KEY,
	Title 		VARCHAR(255) NOT NULL,
    Author 	VARCHAR(255) NOT NULL,
	CreatedDate DATE NOT NULL,
);

CREATE TABLE EventOutcome(
	EventID	INTEGER,
    Type		VARCHAR(50),
    Summary	VARCHAR(1000) NOT NULL,
	Impact	VARCHAR(50) NOT NULL,
    PRIMARY KEY (EventID, Type),
    FOREIGN KEY (EventID) REFERENCES Event(EventID)
    ON DELETE CASCADE
    ON UPDATE CASCADE
);

CREATE TABLE TypeField(
	Type		VARCHAR(50) PRIMARY KEY,
    Field		VARCHAR(50) NOT NULL
);

CREATE TABLE IntellectualIdea(
	ArtifactID	INTEGER PRIMARY KEY,
    Type		VARCHAR(50) NOT NULL,
	Scope		VARCHAR(100) NOT NULL,
    FOREIGN KEY (ArtifactID) REFERENCES Artifact(ArtifactID)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
    FOREIGN KEY (Type) REFERENCES TypeField(Type)
);

CREATE TABLE PhysicalObject(
	ArtifactID	INTEGER PRIMARY KEY,
    Materials	VARCHAR(50) NOT NULL,
    Dimensions	VARCHAR(50) NOT NULL,
    Weight	FLOAT NOT NULL,
    FOREIGN KEY (ArtifactID) REFERENCES Artifact(ArtifactID)
    ON DELETE CASCADE
    ON UPDATE CASCADE
);

CREATE TABLE StatusType(
	LegalStatus	VARCHAR(50) PRIMARY KEY,
	Type		VARCHAR(50) NOT NULL
);

CREATE TABLE Textual(
	ArtifactID	INTEGER PRIMARY KEY,
    LegalStatus	VARCHAR(50) NOT NULL,
	Language	VARCHAR(50) NOT NULL,
    FOREIGN KEY (ArtifactID) REFERENCES Artifact(ArtifactID)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
    FOREIGN KEY (LegalStatus) REFERENCES StatusType(LegalStatus)
);

CREATE TABLE ParticipatedIn(
 	EventID	INTEGER,
    FigureID	INTEGER,
	Role		VARCHAR(100) NOT NULL,
	PRIMARY KEY (EventID, FigureID),
    FOREIGN KEY (EventID) REFERENCES Event(EventID)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
    FOREIGN KEY (FigureID) REFERENCES HistoricalFigure(FigureID)
    ON DELETE CASCADE
    ON UPDATE CASCADE
);

CREATE TABLE CreatedBy(
	ArtifactID	INTEGER,
	FigureID	INTEGER,
	Role		VARCHAR(100) NOT NULL,
	PRIMARY KEY (ArtifactID, FigureID),
	FOREIGN KEY (ArtifactID) REFERENCES Artifact(ArtifactID)
    ON DELETE CASCADE
	ON UPDATE CASCADE,
	FOREIGN KEY (FigureID) REFERENCES HistoricalFigure(FigureID)
	ON DELETE CASCADE
	ON UPDATE CASCADE
);

CREATE TABLE RestsDuration(
	StartDate	DATE,
    EndDate	DATE,
	Duration 	VARCHAR(20) NOT NULL,
    PRIMARY KEY (StartDate, EndDate)
);

CREATE TABLE RestsAt(
	ArtifactID	INTEGER,
    Name		VARCHAR(100),
    City		VARCHAR(100),
    Country	VARCHAR(100),
    StartDate	DATE NOT NULL,
    EndDate	DATE NOT NULL,
    PRIMARY KEY (ArtifactID, Name, City, Country),
    FOREIGN KEY (ArtifactID) REFERENCES Artifact(ArtifactID)
	ON DELETE CASCADE
	ON UPDATE CASCADE,
	FOREIGN KEY (Name, City, Country) REFERENCES Location(Name, City, Country)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
    FOREIGN KEY (StartDate, EndDate) REFERENCES RestsDuration(StartDate, EndDate)
);

CREATE TABLE LocatedAt(
	EventID	INTEGER,
    Name		VARCHAR (100),
    City		VARCHAR (100),
    Country	VARCHAR (100),
    PRIMARY KEY (EventID, Name, City, Country),
    FOREIGN KEY (EventID) REFERENCES Event(EventID)
	ON DELETE CASCADE
	ON UPDATE CASCADE,
	FOREIGN KEY (Name, City, Country) REFERENCES Location(Name, City, Country)
    ON DELETE CASCADE
    ON UPDATE CASCADE
);

CREATE TABLE MemberOf(
	FigureID		INTEGER,
    OrganizationID	INTEGER,
    Role 			VARCHAR(100) NOT NULL,
    PRIMARY KEY (FigureID, OrganizationID),
    FOREIGN KEY (FigureID) REFERENCES HistoricalFigure(FigureID)
	ON DELETE CASCADE
	ON UPDATE CASCADE,
	FOREIGN KEY (OrganizationID) REFERENCES Organization(OrganizationID)
    ON DELETE CASCADE
    ON UPDATE CASCADE
);

CREATE TABLE OrganizationData(
	URL			VARCHAR(2048),
    OrganizationID	INTEGER,
    Data			VARCHAR(2000) NOT NULL,
    PRIMARY KEY (URL, OrganizationID),
    FOREIGN KEY (URL) REFERENCES Citation(URL)
	ON UPDATE CASCADE,
	FOREIGN KEY (OrganizationID) REFERENCES Organization(OrganizationID)
    ON DELETE CASCADE
    ON UPDATE CASCADE
);

CREATE TABLE EventData(
	URL		VARCHAR(2048),
    EventID	INTEGER,
    Data		VARCHAR(2000) NOT NULL,
    PRIMARY KEY (URL, EventID),
    FOREIGN KEY (URL) REFERENCES Citation(URL)
	ON UPDATE CASCADE,
	FOREIGN KEY (EventID) REFERENCES Event(EventID)
    ON DELETE CASCADE
    ON UPDATE CASCADE
);

CREATE TABLE FigureData(
	URL		VARCHAR(2048),
    FigureID	INTEGER,
    Data		VARCHAR(2000) NOT NULL,
    PRIMARY KEY (URL, FigureID),
    FOREIGN KEY (URL) REFERENCES Citation(URL)
	ON UPDATE CASCADE,
	FOREIGN KEY (FigureID) REFERENCES HistoricalFigure(FigureID)
    ON DELETE CASCADE
    ON UPDATE CASCADE
);

CREATE TABLE MovementData(
	URL		VARCHAR(2048),
    MovementID	INTEGER,
    Data		VARCHAR(2000) NOT NULL,
    PRIMARY KEY (URL, MovementID),
    FOREIGN KEY (URL) REFERENCES Citation(URL)
	ON UPDATE CASCADE,
	FOREIGN KEY (MovementID) REFERENCES Movement(MovementID)
    ON DELETE CASCADE
    ON UPDATE CASCADE
);

CREATE TABLE ArtifactData(
	URL		VARCHAR(2048),
    ArtifactID	INTEGER,
    Data		VARCHAR(2000) NOT NULL,
    PRIMARY KEY (URL, ArtifactID),
    FOREIGN KEY (URL) REFERENCES Citation(URL)
	ON UPDATE CASCADE,
	FOREIGN KEY (ArtifactID) REFERENCES Artifact(ArtifactID)
    ON DELETE CASCADE
    ON UPDATE CASCADE
);

CREATE TABLE Mentored(
	MentorID		INTEGER,
    ApprenticeID		INTEGER,
    PRIMARY KEY (MentorID, ApprenticeID),
    FOREIGN KEY (MentorID) REFERENCES HistoricalFigure(FigureID)
	ON DELETE CASCADE
	ON UPDATE CASCADE,
	FOREIGN KEY (ApprenticeID) REFERENCES HistoricalFigure(FigureID)
    ON DELETE CASCADE
    ON UPDATE CASCADE
);
