/**************************************************/
/*                                                */
/*        Jakub Namyślak - NEPHS Database         */
/*                                                */
/**************************************************/

DROP DATABASE IF EXISTS Shop;
CREATE DATABASE Shop;
USE Shop;

CREATE TABLE Products (
    Id int UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    Name varchar(100) NOT NULL,
    Category varchar(50) NOT NULL,
    Price decimal(10, 2) NOT NULL,
    Amount int UNSIGNED NOT NULL
);

START TRANSACTION;

INSERT INTO Products(Name, Category, Price, Amount) VALUES
(
    "Przecier pomidorowy",
    "Art. spożywcze",
    7.99,
    133
),
(
    "Papier toaletowy",
    "Art. higieniczne",
    13.99,
    40
),
(
    "Woda mineralna",
    "Art. spożywcze",
    1.99,
    100
),
(
    "Ziemniaki 1kg",
    "Art. spożywcze",
    7.99,
    20
),
(
    "Jabłka 1kg",
    "Art. spożywcze",
    9.99,
    10
),
(
    "Sernik duński 1dag",
    "Art. cukiernicze",
    13.99,
    5
),
(
    "Chleb żytni",
    "Art. spożywcze",
    6.99,
    30
),
(
    "Bułka poranna",
    "Art. spożywcze",
    0.75,
    20
);

COMMIT;

CREATE USER "nephs-products"@"localhost"
IDENTIFIED WITH caching_sha2_password
BY "root";

GRANT SELECT, INSERT, CREATE, DROP, UPDATE, DELETE
ON Shop.*
TO "nephs-products"@"localhost"