/**************************************************/
/*                                                */
/*        Jakub Namyślak - NEPHS Database         */
/*                                                */
/**************************************************/

DROP DATABASE IF EXISTS school;
CREATE DATABASE school;
USE school;

CREATE TABLE Classes (
    Id int UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    Stage tinyint UNSIGNED NOT NULL CHECK(Stage BETWEEN 0 AND 6),
    Letter char NOT NULL CHECK(Letter IN ('A', 'B', 'C', 'D')),
    UNIQUE(Stage, Letter)
);
INSERT INTO Classes(Stage, Letter) VALUES
(1, 'A'),
(1, 'B'),
(5, 'A');

CREATE TABLE Students (
    Id int UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    ClassId int UNSIGNED NOT NULL,
    Name varchar(255) NOT NULL,
    Surname varchar(255) NOT NULL,
    CONSTRAINT fk_Classes
    FOREIGN KEY(ClassId)
    REFERENCES Classes(Id)
    ON UPDATE CASCADE
    ON DELETE CASCADE
);
INSERT INTO Students(ClassId, Name, Surname) VALUES
(1, "Marek", "Bydłosz"),
(2, "Alicja", "Gocyła"),
(3, "Jakub", "Namyślak");

DROP USER IF EXISTS "dbconn"@"localhost";
DROP USER IF EXISTS "nephs"@"localhost";
DROP USER IF EXISTS "nephs-CRUD"@"localhost";

CREATE USER "nephs-CRUD"@"localhost" 
IDENTIFIED WITH caching_sha2_password
BY "root";

GRANT SELECT, INSERT, CREATE, DROP, UPDATE, DELETE
ON school.*
TO "nephs-CRUD"@"localhost";