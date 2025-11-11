<?php
require_once '../cros_headers.php';
require_once '../db_connect.php';

$input = json_decode(file_get_contents('php://input'), true);

$nom = $conn->real_escape_string($input['nom']);
$email = $conn->real_escape_string($input['email']);
$password = password_hash($input['password'], PASSWORD_BCRYPT);
$role = $conn->real_escape_string($input['role']);
$statut = $conn->real_escape_string($input['statut']);

$sql = "INSERT INTO utilisateurs (nom, email, password, role, statut) 
        VALUES ('$nom', '$email', '$password', '$role', '$statut')";

if ($conn->query($sql)) {
    echo json_encode([
        "success" => true,
        "message" => "Utilisateur ajouté avec succès.",
        "user_id" => $conn->insert_id
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => "Erreur lors de l'ajout de l'utilisateur."
    ]);
}
?>