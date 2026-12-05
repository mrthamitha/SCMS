
USE complaint_management;

-- =====================================
-- 1. DEMO USERS
-- =====================================

INSERT INTO users (full_name, email, password_hash, role)
VALUES
(
    'Demo Student',
    'student@scms.com',
    '$2b$12$nt1XJ/vQnzX0.NvzFk4p0uROu0IqRA5/4bV6EkU2Hu3UvZgwomE6K',
    'USER'
),
(
    'Demo Staff',
    'staff@scms.com',
    '$2b$12$reWBOFtoR62eRQi6hcNSluYx3VZ874DpxLHYYmU1k1cmdfFd47JX2',
    'STAFF'
),
(
    'Demo Admin',
    'admin@scms.com',
    '$2b$12$QQL9Thd29fYY2UdcQSFDXOlwUCoYqD/nRYt2lEjs4tUyw/CSqsIAG',
    'ADMIN'
)
ON DUPLICATE KEY UPDATE
    full_name = VALUES(full_name),
    password_hash = VALUES(password_hash),
    role = VALUES(role);


-- =====================================
-- 2. DEMO DEPARTMENTS
-- =====================================

INSERT INTO departments (name, description)
SELECT 'IT Services', 'Technical support and IT-related complaints'
WHERE NOT EXISTS (
    SELECT 1 FROM departments WHERE name = 'IT Services'
);

INSERT INTO departments (name, description)
SELECT 'Facilities', 'Building and maintenance-related complaints'
WHERE NOT EXISTS (
    SELECT 1 FROM departments WHERE name = 'Facilities'
);

INSERT INTO departments (name, description)
SELECT 'Academic', 'Academic and examination-related complaints'
WHERE NOT EXISTS (
    SELECT 1 FROM departments WHERE name = 'Academic'
);

INSERT INTO departments (name, description)
SELECT 'Library', 'Library services and facilities complaints'
WHERE NOT EXISTS (
    SELECT 1 FROM departments WHERE name = 'Library'
);


-- =====================================
-- 3. DEMO COMPLAINTS
-- =====================================

INSERT INTO complaints
(user_id, title, description, category, priority, status)
SELECT
    u.id,
    'Wi-Fi Connection Problem',
    'Unable to connect to the campus Wi-Fi network.',
    'IT Services',
    'HIGH',
    'SUBMITTED'
FROM users u
WHERE u.email = 'student@scms.com'
AND NOT EXISTS (
    SELECT 1 FROM complaints c
    WHERE c.user_id = u.id
    AND c.title = 'Wi-Fi Connection Problem'
);


INSERT INTO complaints
(user_id, title, description, category, priority, status)
SELECT
    u.id,
    'Classroom Projector Issue',
    'The projector in the classroom is not working properly.',
    'Facilities',
    'MEDIUM',
    'IN_PROGRESS'
FROM users u
WHERE u.email = 'student@scms.com'
AND NOT EXISTS (
    SELECT 1 FROM complaints c
    WHERE c.user_id = u.id
    AND c.title = 'Classroom Projector Issue'
);


INSERT INTO complaints
(user_id, title, description, category, priority, status)
SELECT
    u.id,
    'Library Book Availability',
    'A required academic book is not available in the library.',
    'Library',
    'LOW',
    'RESOLVED'
FROM users u
WHERE u.email = 'student@scms.com'
AND NOT EXISTS (
    SELECT 1 FROM complaints c
    WHERE c.user_id = u.id
    AND c.title = 'Library Book Availability'
);
