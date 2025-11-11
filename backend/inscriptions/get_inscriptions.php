<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: http://localhost:4200');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

require_once '../db_connect.php';

$response = ["success" => false, "data" => [], "count" => 0, "stats" => []];

try {
    // Vérifier la connexion
    if ($conn->connect_error) {
        throw new Exception("Erreur de connexion: " . $conn->connect_error);
    }

    $sql = "SELECT i.*, 
            u.nom as apprenant_nom, u.email,
            f.titre as formation_titre, f.description, f.duree, f.niveau, f.prix,
            uf.nom as formateur_nom, uf.email as formateur_email
            FROM inscriptions i
            LEFT JOIN utilisateurs u ON i.utilisateur_id = u.id
            LEFT JOIN formations f ON i.formation_id = f.id
            LEFT JOIN utilisateurs uf ON f.formateur_id = uf.id
            ORDER BY i.date_inscription DESC";

    $result = $conn->query($sql);
    
    if ($result === false) {
        throw new Exception("Erreur SQL: " . $conn->error);
    }

    $data = [];
    $stats = [
        "total" => 0,
        "en_attente" => 0,
        "confirmé" => 0,
        "terminé" => 0,
        "annulé" => 0
    ];

    while ($row = $result->fetch_assoc()) {
        $data[] = $row;
        $stats["total"]++;
        
        // Gérer les statuts avec des clés cohérentes
        $statut = $row["statut"] ?? '';
        if ($statut === 'en attente') {
            $stats["en_attente"]++;
        } elseif ($statut === 'confirmé') {
            $stats["confirmé"]++;
        } elseif ($statut === 'terminé') {
            $stats["terminé"]++;
        } elseif ($statut === 'annulé') {
            $stats["annulé"]++;
        }
    }

    $response["success"] = true;
    $response["data"] = $data;
    $response["count"] = count($data);
    $response["stats"] = $stats;

} catch (Exception $e) {
    $response["message"] = "Erreur: " . $e->getMessage();
    error_log("Erreur get_inscriptions: " . $e->getMessage());
}

// Fermer la connexion
if (isset($conn)) {
    $conn->close();
}

echo json_encode($response, JSON_UNESCAPED_UNICODE);
?>