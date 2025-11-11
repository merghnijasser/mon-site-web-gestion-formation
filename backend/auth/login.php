<?php
// CORS headers pour "credentials" : ne jamais utiliser '*', mettez bien la bonne URL Angular !
header('Access-Control-Allow-Origin: http://localhost:4200');
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Methods: POST, OPTIONS');

// OPTIONS : répondre direct à la préflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

header('Content-Type: application/json');

$input = json_decode(file_get_contents('php://input'), true);

if (!isset($input['email'], $input['password'])) {
    echo json_encode(['success' => false, 'message' => 'Email et mot de passe requis.']);
    exit;
}

$email = $input['email'];
$password = $input['password'];

try {
    $pdo = new PDO('mysql:host=127.0.0.1;dbname=gestion_formation;charset=utf8mb4', 'root', '', [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    ]);
    $stmt = $pdo->prepare('SELECT * FROM utilisateurs WHERE email = ? AND statut = "actif" LIMIT 1');
    $stmt->execute([$email]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$user) {
        echo json_encode(['success' => false, 'message' => 'Utilisateur non trouvé ou inactif.']);
        exit;
    }

    if (!password_verify($password, $user['password'])) {
        echo json_encode(['success' => false, 'message' => 'Mot de passe incorrect.']);
        exit;
    }

    // Connexion OK – token simple (à remplacer par une solution plus sécurisée en production)
    $payload = [
        'id' => $user['id'],
        'email' => $user['email'],
        'role' => $user['role'],
        'exp' => time() + 3600
    ];
    $token = base64_encode(json_encode($payload));

    $userResponse = [
        'id' => (int)$user['id'],
        'nom' => $user['nom'],
        'email' => $user['email'],
        'role' => $user['role'],
        'statut' => $user['statut']
    ];

    echo json_encode([
        'success' => true,
        'message' => 'Connexion réussie.',
        'user'    => $userResponse,
        'token'   => $token
    ]);
} catch (Exception $e) {
    echo json_encode(['success' => false, 'message' => 'Erreur serveur: '.$e->getMessage()]);
}
?>
