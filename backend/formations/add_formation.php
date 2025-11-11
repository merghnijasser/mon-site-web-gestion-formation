<?php
require_once '../cros_headers.php';
require_once '../db_connect.php';

$input = json_decode(file_get_contents('php://input'), true);

$titre = $conn->real_escape_string($input['titre']);
$description = $conn->real_escape_string($input['description']);
$duree = intval($input['duree']);
$niveau = $conn->real_escape_string($input['niveau']);
$formateur_id = intval($input['formateur_id']);
$prix = floatval($input['prix']);

$query = "INSERT INTO formations (titre, description, duree, niveau, formateur_id, prix)
            VALUES ('$titre', '$description', $duree, '$niveau', $formateur_id, $prix)";

if ($conn->query($query)) {
    echo json_encode([
        "success" => true,
        "message" => "Formation ajoutée avec succès",
        "formation_id" => $conn->insert_id
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => "Erreur lors de l'ajout de la formation."
    ]);
}
?>