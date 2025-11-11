<?php
// Paramètres de connexion à la base de données
$host = "localhost";
$user = "root"; // Mets ton utilisateur ici (par défaut sur XAMPP : "root")
$password = ""; // Mets ton mot de passe ici (par défaut sur XAMPP : "")
$dbname = "gestion_formation";

// Connexion à MySQL/MariaDB
$conn = new mysqli($host, $user, $password, $dbname);

// Gestion des erreurs de connexion
if ($conn->connect_error) {
    die("Erreur de connexion à la base de données : " . $conn->connect_error);
}

// Activer l'encodage UTF-8
$conn->set_charset("utf8mb4");
?>
