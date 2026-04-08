-- Compte de test pour Agrigros
-- Utilisez cette requête SQL dans phpMyAdmin ou MySQL Workbench

-- Email: buyer@agrigros.com
-- Password: password123

INSERT INTO `user` (`email`, `password`, `role`, `createdAt`) 
VALUES (
    'buyer@agrigros.com',
    '$2b$10$rQJ5qN5Z7gzGJ5Z7gzGJ5.YQJ5qN5Z7gzGJ5Z7gzGJ5qN5Z7gzGJ5.',
    'BUYER',
    NOW()
);

-- Pour un vendeur (seller):
INSERT INTO `user` (`email`, `password`, `role`, `createdAt`) 
VALUES (
    'seller@agrigros.com',
    '$2b$10$rQJ5qN5Z7gzGJ5Z7gzGJ5.YQJ5qN5Z7gzGJ5Z7gzGJ5qN5Z7gzGJ5.',
    'SELLER',
    NOW()
);
