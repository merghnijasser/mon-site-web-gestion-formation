<?php
require_once '../cros_headers.php';
require_once '../db_connect.php';

$input = json_decode(file_get_contents('php://input'), true);

$id = intval($input['id']);
$titre = $conn->real_escape_string($input['titre']);
$description = $conn->real_escape_string($input['description']);
$duree = intval($input['duree']);
$niveau = $conn->real_escape_string($input['niveau']);
$formateur_id = intval($input['formateur_id']);
$prix = floatval($input['prix']);

$query = "UPDATE formations SET 
            titre='$titre', description='$description', duree=$duree, 
            niveau='$niveau', formateur_id=$formateur_id, prix=$prix 
          WHERE id=$id";

if ($conn->query($query)) {
    echo json_encode([
        "success" => true,
        "message" => "Formation modifiée avec succès"
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => "Erreur lors de la modification de la formation."
    ]);
}
?>