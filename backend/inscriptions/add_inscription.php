<?php
require_once '../cros_headers.php';
require_once '../db_connect.php';

$input = json_decode(file_get_contents('php://input'), true);
$utilisateur_id = intval($input["utilisateur_id"]);
$formation_id = intval($input["formation_id"]);
$statut = isset($input["statut"]) ? $conn->real_escape_string($input["statut"]) : 'en attente';

$sql = "INSERT INTO inscriptions (utilisateur_id, formation_id, statut) 
        VALUES ($utilisateur_id, $formation_id, '$statut')";

if ($conn->query($sql)) {
    echo json_encode([
        "success" => true,
        "message" => "Inscription ajoutée avec succès.",
        "inscription_id" => $conn->insert_id
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => "Erreur lors de l'ajout."
    ]);
}
?>
