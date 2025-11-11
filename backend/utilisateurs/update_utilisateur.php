<?php
require_once '../cros_headers.php';
require_once '../db_connect.php';

$input = json_decode(file_get_contents('php://input'), true);
$id = intval($input['id']);

$nom = $conn->real_escape_string($input['nom']);
$email = $conn->real_escape_string($input['email']);
$role = $conn->real_escape_string($input['role']);
$statut = $conn->real_escape_string($input['statut']);

$sql = "UPDATE utilisateurs SET nom='$nom', email='$email', role='$role', statut='$statut' WHERE id=$id";

if ($conn->query($sql)) {
    echo json_encode([
        "success" => true,
        "message" => "Utilisateur modifié avec succès."
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => "Erreur lors de la modification."
    ]);
}
?>