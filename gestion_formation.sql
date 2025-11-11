-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Hôte : 127.0.0.1
-- Généré le : mar. 11 nov. 2025 à 18:01
-- Version du serveur : 10.4.32-MariaDB
-- Version de PHP : 8.1.25

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de données : `gestion_formation`
--

-- --------------------------------------------------------

--
-- Structure de la table `formations`
--

CREATE TABLE `formations` (
  `id` int(11) NOT NULL,
  `titre` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `duree` int(11) DEFAULT NULL,
  `niveau` enum('débutant','intermédiaire','avancé') DEFAULT 'débutant',
  `formateur_id` int(11) DEFAULT NULL,
  `date_creation` date DEFAULT curdate(),
  `prix` decimal(10,2) DEFAULT 0.00
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `formations`
--

INSERT INTO `formations` (`id`, `titre`, `description`, `duree`, `niveau`, `formateur_id`, `date_creation`, `prix`) VALUES
(1, 'Angular Débutant', 'Apprendre les bases d Angular pour le développement web moderne', 40, 'débutant', 2, '2025-10-07', 299.00),
(2, 'PHP Avancé', 'Maîtriser la programmation orientée objet et les design patterns en PHP', 60, 'avancé', 5, '2025-10-07', 499.00),
(3, 'MySQL pour Tous', 'Apprendre les bases de données relationnelles et le langage SQL', 30, 'intermédiaire', 2, '2025-10-07', 349.00),
(4, 'Bootstrap 5', 'Créer des interfaces responsive et modernes avec Bootstrap', 25, 'débutant', 5, '2025-10-07', 199.00),
(5, 'Spring boot', 'installer l\'énvironéments', 20, 'débutant', 2, '2025-10-19', 150.00);

-- --------------------------------------------------------

--
-- Structure de la table `inscriptions`
--

CREATE TABLE `inscriptions` (
  `id` int(11) NOT NULL,
  `utilisateur_id` int(11) DEFAULT NULL,
  `formation_id` int(11) DEFAULT NULL,
  `date_inscription` date DEFAULT curdate(),
  `statut` enum('en attente','confirmé','terminé','annulé') DEFAULT 'en attente'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `inscriptions`
--

INSERT INTO `inscriptions` (`id`, `utilisateur_id`, `formation_id`, `date_inscription`, `statut`) VALUES
(1, 3, 1, '2025-10-07', 'confirmé'),
(2, 4, 1, '2025-10-07', 'confirmé'),
(3, 3, 2, '2025-10-07', 'annulé'),
(4, 4, 3, '2025-10-07', 'confirmé'),
(5, 3, 5, '2025-10-19', 'annulé'),
(6, 7, 1, '2025-10-20', 'confirmé'),
(7, 7, 2, '2025-10-20', 'en attente'),
(8, 7, 5, '2025-10-20', 'confirmé'),
(9, 8, 2, '2025-10-20', 'en attente'),
(10, 2, 1, '2025-10-22', 'terminé');

-- --------------------------------------------------------

--
-- Structure de la table `utilisateurs`
--

CREATE TABLE `utilisateurs` (
  `id` int(11) NOT NULL,
  `nom` varchar(100) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('admin','formateur','apprenant') DEFAULT 'apprenant',
  `date_creation` timestamp NOT NULL DEFAULT current_timestamp(),
  `statut` enum('actif','inactif') DEFAULT 'actif'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `utilisateurs`
--

INSERT INTO `utilisateurs` (`id`, `nom`, `email`, `password`, `role`, `date_creation`, `statut`) VALUES
(1, 'Admin Principal', 'admin@formation.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin', '2025-10-07 13:31:21', 'actif'),
(2, 'Pierre Martin', 'formateur@formation.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'formateur', '2025-10-07 13:31:21', 'actif'),
(3, 'Marie Dubois', 'apprenant@formation.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'apprenant', '2025-10-07 13:31:21', 'actif'),
(4, 'Sophie Lambert', 'sophie@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'apprenant', '2025-10-07 13:31:21', 'actif'),
(5, 'Thomas Bernard', 'thomas@formation.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'formateur', '2025-10-07 13:31:21', 'actif'),
(6, 'jasser merghni', 'merghnijasser100@gmail.com', '$2y$10$VcnFj7CcNkahKYYQy8Jj0OBCsxGlCoL8Qgo26cJqKilxrCFOnKQt.', 'admin', '2025-10-19 17:27:54', 'actif'),
(7, 'hamza merghni', 'hamza@gmail.com', '$2y$10$GiqRs6XiF9oLr6KGivJNsesTdJjWNBaRVQzTh/.xbGyVnBA.oCsgm', 'apprenant', '2025-10-20 17:34:20', 'actif'),
(8, 'loujayn merghni', 'loyjayn@gmail.com', '$2y$10$L1Zx4T.VPFvG.catDFJTb.u/XFt7AeQQdOrT8ZaQ6HWB/CszXH94S', 'apprenant', '2025-10-20 18:43:17', 'actif'),
(9, 'ghassen merghni', 'merghnighassen@gmail.com', '$2y$10$ZWKLwzBsk1UuPRKkJYmZ4Okhbe9y3zSHTN8iARLO0uhHo9AOWwnpq', 'formateur', '2025-10-22 17:57:26', 'actif');

--
-- Index pour les tables déchargées
--

--
-- Index pour la table `formations`
--
ALTER TABLE `formations`
  ADD PRIMARY KEY (`id`),
  ADD KEY `formateur_id` (`formateur_id`);

--
-- Index pour la table `inscriptions`
--
ALTER TABLE `inscriptions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `utilisateur_id` (`utilisateur_id`),
  ADD KEY `formation_id` (`formation_id`);

--
-- Index pour la table `utilisateurs`
--
ALTER TABLE `utilisateurs`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT pour les tables déchargées
--

--
-- AUTO_INCREMENT pour la table `formations`
--
ALTER TABLE `formations`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT pour la table `inscriptions`
--
ALTER TABLE `inscriptions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT pour la table `utilisateurs`
--
ALTER TABLE `utilisateurs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- Contraintes pour les tables déchargées
--

--
-- Contraintes pour la table `formations`
--
ALTER TABLE `formations`
  ADD CONSTRAINT `formations_ibfk_1` FOREIGN KEY (`formateur_id`) REFERENCES `utilisateurs` (`id`) ON DELETE SET NULL;

--
-- Contraintes pour la table `inscriptions`
--
ALTER TABLE `inscriptions`
  ADD CONSTRAINT `inscriptions_ibfk_1` FOREIGN KEY (`utilisateur_id`) REFERENCES `utilisateurs` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `inscriptions_ibfk_2` FOREIGN KEY (`formation_id`) REFERENCES `formations` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
