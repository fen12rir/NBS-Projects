-- MariaDB Schema for National Book Store (NBS) POS Training Platform
-- Target Database: nbs_pos_training
-- Version: 2.0.0 (Enterprise Auth & Multi-Branch Admin Portal)

CREATE DATABASE IF NOT EXISTS nbs_pos_training CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE nbs_pos_training;

-- 1. Branches Reference Table
CREATE TABLE IF NOT EXISTS branches (
  code VARCHAR(32) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  region VARCHAR(100) NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  seat_limit INT NULL DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seed the 11 verified NBS branches
INSERT INTO branches (code, name, region, is_active) VALUES
  ('2438', 'NBS SM North Edsa', 'NCR - North', 1),
  ('2445', 'NBS Robinsons Ortigas', 'NCR - East', 1),
  ('2447', 'NBS Shangrila', 'NCR - Central', 1),
  ('2448', 'NBS SM Megamall', 'NCR - Central', 1),
  ('2211', 'NBS SM Clark', 'Region III - Central Luzon', 1),
  ('2213', 'NBS SM Pampanga', 'Region III - Central Luzon', 1),
  ('2206', 'NBS SM Baguio', 'CAR - Cordillera', 1),
  ('2201', 'NBS Abanao Baguio', 'CAR - Cordillera', 1),
  ('2208', 'NBS SM Hypermarket Laoag', 'Region I - Ilocos', 1),
  ('2360', 'NBS Robinsons Ilocos Norte', 'Region I - Ilocos', 1),
  ('2204', 'NBS Vigan', 'Region I - Ilocos', 1)
ON DUPLICATE KEY UPDATE name = VALUES(name), region = VALUES(region), is_active = VALUES(is_active);

INSERT INTO branches (code, name, is_active) VALUES
  ('2207', 'NBS SM Rosales', 1),
  ('2205', 'NBS Calasiao', 1),
  ('2209', 'NBS Dagupan', 1),
  ('2400', 'NBS SM Dagupan', 1),
  ('2203', 'CBM Urdaneta', 1),
  ('2390', 'NBS SM CITY Urdaneta', 1),
  ('2417', 'NBS Robinsons La Union', 1),
  ('2431', 'NBS SM Laoag', 1),
  ('2429', 'NBS SM La Union', 1),
  ('2215', 'NBS SM Tarlac', 1),
  ('2362', 'NBS Vista Mall Naga', 1),
  ('2212', 'NBS SM Olongapo', 1),
  ('2404', 'NBS SM Olongapo Central', 1),
  ('2210', 'NBS Marquee Mall', 1),
  ('2352', 'NBS New Point Mall Angeles', 1),
  ('2389', 'NBS SM Telabastagan', 1),
  ('2214', 'NBS SM San Fernando', 1),
  ('2416', 'NBS SM Bataan', 1),
  ('2218', 'NBS Cabanatuan', 1),
  ('2217', 'NBS SM MegaCenter Cabanatuam', 1),
  ('2219', 'NBS Robinsons Santiago', 1),
  ('2318', 'NBS SM Cauyan', 1),
  ('2321', 'NBS Solano', 1),
  ('2322', 'NBS SM Cabanatuan', 1),
  ('2343', 'NBS Waltermart Cabanatuan', 1),
  ('2371', 'NBS SM Center Tuguegarao', 1),
  ('2414', 'NBS SM City Tuguegarao', 1),
  ('2392', 'NBS Robinsons Tuguegarao', 1),
  ('2220', 'NBS Gapan', 1),
  ('2423', 'NBS Robinsons Gapan', 1),
  ('2458', 'NBS Glorietta 1', 1),
  ('2287', 'NBS SM Sucat', 1),
  ('2254', 'NBS Alabang ACC', 1),
  ('2255', 'NBS Filinvest Alabang', 1),
  ('2273', 'NBS SM Sta. Rosa', 1),
  ('2250', 'NBS SM Calamba', 1),
  ('2251', 'NBS SM Lucena', 1),
  ('2248', 'NBS Legazpi', 1),
  ('2252', 'NBS SM Naga', 1),
  ('2345', 'NBS Ayala Legazpi', 1),
  ('2382', 'NBS Robinsons Naga', 1),
  ('2394', 'NBS SM Legazpi', 1),
  ('2406', 'NBS Vista Mall Naga', 1),
  ('2426', 'NBS SM Sorsogon', 1),
  ('2409', 'NBS SM Daet', 1),
  ('2473', 'NBS NE Gaisano Masbate', 1),
  ('2478', 'NBS NE Primark Tayabas', 1),
  ('2258', 'NBS SM Muntinlupa', 1),
  ('2323', 'NBS Waltermart Carmona', 1),
  ('2269', 'NBS Paseo De Sta. Rosa', 1),
  ('2326', 'NBS Solenad 3', 1),
  ('2267', 'NBS Pavillion Binan', 1),
  ('2341', 'NBS CLA Pagsanjan', 1),
  ('2372', 'NBS Robinsons Los Banos', 1),
  ('2399', 'NBS Robinsons Galleria South', 1),
  ('2418', 'NBS SM San Pedro', 1),
  ('2422', 'NBS Southwoods Mall', 1),
  ('2465', 'NBS NE Terminal Alabang', 1),
  ('2471', 'NBS NE Imall Canlubag', 1),
  ('2475', 'NBS NE Sunstar Mall', 1),
  ('2485', 'NBS SM Nuvali', 1),
  ('2342', 'NBS Waltermart Makati', 1),
  ('2380', 'NBS San Lorenzo', 1),
  ('2279', 'NBS Cash and Carry', 1),
  ('2280', 'NBS Rockwell', 1),
  ('2401', 'NBS Ayala Circuit Makati', 1),
  ('2449', 'NBS Recto', 1),
  ('2463', 'NBS Binondo', 1),
  ('2451', 'NBS Rizal Avenue', 1),
  ('2452', 'NBS Robinsons Otis', 1),
  ('2277', 'NBS Taft', 1),
  ('2462', 'NBS Assembly Grounds', 1),
  ('2480', 'NBS Pearlbank Centre', 1),
  ('2481', 'NBS NE Bankmer', 1),
  ('2440', 'NBS Superbranch (Cubao)', 1),
  ('2439', 'NBS Ali Mall', 1),
  ('2444', 'NBS GH Mall', 1),
  ('2264', 'NBS SM Bacoor', 1),
  ('2265', 'NBS SM Dasmarinas', 1),
  ('2282', 'NBS Market Market', 1),
  ('2276', 'NBS SM Mall of Asia', 1),
  ('2284', 'NBS SM Aura', 1),
  ('2379', 'Outlet Store', 1),
  ('2257', 'NBS SM Best Las Pinas', 1),
  ('2354', 'NBS Robinsons Las Pinas', 1),
  ('2286', 'NBS SM Bicutan', 1),
  ('2285', 'NBS SM BF Sucat', 1),
  ('2403', 'NBS Ayala Manila Bay', 1),
  ('2249', 'NBS Robinsons Palawan', 1),
  ('2381', 'NBS SM City Puerto Princesa', 1),
  ('2450', 'NBS National Everyday New Port', 1),
  ('2427', 'NBS National Everyday PTIX', 1),
  ('2469', 'NBS Evia', 1),
  ('2315', 'NBS Ayala Tagaytay', 1),
  ('2260', 'NBS Ayala Imus', 1),
  ('2262', 'NBS Robinsons Imus', 1),
  ('2266', 'NBS SM Rosario', 1),
  ('2346', 'NBS SM Trece', 1),
  ('2350', 'NBS Robinsons General Trias', 1),
  ('2385', 'NBS SM Center Imus', 1),
  ('2261', 'NBS Dela Salle Dasma', 1),
  ('2263', 'NBS SM Molino', 1),
  ('2413', 'NBS SM Tanza', 1),
  ('2424', 'NBS Waltermart Bacoor', 1),
  ('2472', 'NBS NE Vista Mall Dasma', 1),
  ('2464', 'NBS Harbor Point Mall Subic', 1),
  ('2333', 'NBS Iba Zambales', 1),
  ('2457', 'NBS Robinsons Ermita', 1),
  ('2283', 'NBS Shopwise Sucat', 1),
  ('2456', 'NBS Metropoint', 1),
  ('2270', 'NBS Robinsons Lipa', 1),
  ('2272', 'NBS SM Lipa', 1),
  ('2271', 'NBS SM Batangas', 1),
  ('2268', 'NBS Batangas Bay', 1),
  ('2376', 'NBS SM Lemery', 1),
  ('2339', 'NBS SM Hypermarket Rosario', 1),
  ('2419', 'NBS SM Sto Tomas', 1),
  ('2253', 'NBS SM San Pablo', 1),
  ('2329', 'NBS SM Seaside', 1),
  ('2301', 'NBS SM Iloilo', 1),
  ('2303', 'NBS Gaisano Davao', 1),
  ('2304', 'NBS SM Davao', 1),
  ('2302', 'NBS Ayala Abreeza Davao', 1),
  ('2305', 'NBS SM Lanang Davao', 1),
  ('2365', 'NBS Gaisano Digos', 1),
  ('2377', 'NBS Gaisano Toril', 1),
  ('2397', 'NBS Robinsons Valencia', 1),
  ('2309', 'NBS KCC Veranza', 1),
  ('2311', 'NBS Robinsons General Santos', 1),
  ('2313', 'NBS SM General Santos', 1),
  ('2289', 'NBS Bohol', 1),
  ('2290', 'NBS Mango Plaza Cebu', 1),
  ('2336', 'NBS Robinsons Cebu', 1),
  ('2332', 'NBS Robinsons Tacloban', 1),
  ('2388', 'NBS Robinsons North Tacloban', 1),
  ('2383', 'NBS Robinsons Ormoc', 1),
  ('2393', 'NBS SM Ormoc', 1),
  ('2296', 'NBS Gaisano Bacolod', 1),
  ('2297', 'NBS Robinsons Bacolod', 1),
  ('2300', 'NBS SM Bacolod', 1),
  ('2395', 'NBS Robinsons Pavia', 1),
  ('2298', 'NBS Robinsons Iloilo', 1),
  ('2348', 'NBS Robinsons Jaro', 1),
  ('2398', 'NBS Festive Walk Iloilo', 1),
  ('2391', 'NBS Robinsons Antique', 1),
  ('2299', 'NBS Robinsons Roxas', 1),
  ('2412', 'NBS SM Roxas', 1),
  ('2356', 'NBS SM Hypermarket Cadiz', 1),
  ('2428', 'NBS SM J Mall', 1),
  ('2291', 'NBS Parkmall Cebu', 1),
  ('2294', 'NBS SM Consolacion', 1),
  ('2361', 'NBS SM Hypermarket Lapu-Lapu', 1),
  ('2373', 'NBS Island Central Mactan', 1),
  ('2306', 'NBS Ayala Centrio CDO', 1),
  ('2307', 'NBS Borja CDO', 1),
  ('2310', 'NBS Limketkai CDO', 1),
  ('2312', 'NBS SM CDO', 1),
  ('2370', 'NBS SM CDO Premier', 1),
  ('2357', 'NBS Robinsons Butuan', 1),
  ('2402', 'NBS SM Butuan', 1),
  ('2338', 'NBS Robinsons Tagum', 1),
  ('2355', 'NBS Gaisano Tagum', 1),
  ('2374', 'NBS Robinsons Iligan', 1),
  ('2308', 'NBS Geege Mall Ozamiz', 1),
  ('2420', 'NBS Siargao', 1),
  ('3214', 'NBEX Dipolog', 1),
  ('2324', 'NBS KCC Zamboanga', 1),
  ('2430', 'NBS Robinsons Pagadian', 1),
  ('2432', 'NBS KCC Cotabato', 1),
  ('2453', 'NBS SM Manila', 1),
  ('2454', 'NBS SM San Lazaro', 1),
  ('2455', 'NBS SM Sta. Mesa', 1),
  ('2225', 'NBS SM Fairview', 1),
  ('3202', 'NBEX Retiro', 1),
  ('3203', 'NBEX Munoz', 1),
  ('3205', 'NBEX Marikina', 1),
  ('3206', 'NBEX Concepcion Marikina', 1),
  ('3207', 'NBEX Pasig', 1),
  ('3208', 'NBEX Pateros', 1),
  ('3204', 'NBEX Malolos', 1),
  ('2316', 'NBS V Central Molino', 1),
  ('3209', 'NBEX Imus', 1),
  ('3200', 'NBEX Angeles', 1),
  ('3216', 'NBEX Pacific Mall Lucena', 1),
  ('3210', 'NBEX Paniqui', 1),
  ('2238', 'NBS SM Angono', 1),
  ('2235', 'NBS Antipolo', 1),
  ('2239', 'NBS SM Masinag', 1),
  ('2242', 'NBS Victory Antipolo', 1),
  ('2317', 'NBS Robinsons Antipolo', 1),
  ('2246', 'NBS Robinsons Cainta', 1),
  ('2222', 'NBS Montalban', 1),
  ('2320', 'NBS SM San Mateo', 1),
  ('2240', 'NBS SM Taytay', 1),
  ('2442', 'NBS Robinsons Magnolia', 1),
  ('2441', 'NBS New Farmers', 1),
  ('2233', 'NBS Katipunan', 1),
  ('2244', 'NBS Cyber Mall', 1),
  ('2319', 'NBS UP Town Center Katipunan', 1),
  ('2234', 'NBS SM Marikina', 1),
  ('2396', 'NBS Ayala Feliz', 1),
  ('2237', 'NBS Robinsons Metro East', 1),
  ('2236', 'NBS Q Plaza', 1),
  ('2241', 'NBS Sta Lucia East', 1),
  ('2230', 'NBS SM Marilao', 1),
  ('2229', 'NBS SM Baliwag', 1),
  ('2232', 'NBS Waltermart Sta Maria', 1),
  ('2387', 'NBS SM Pulilan', 1),
  ('2433', 'NBS Vista Mall Malolos', 1),
  ('2340', 'NBS Starmall San Jose Del Monte', 1),
  ('2349', 'NBS SM San Jose Del Monte', 1),
  ('2221', 'NBS Ayala Fairview Terraces', 1),
  ('2223', 'NBS Zabarte', 1),
  ('2224', 'NBS Robinsons Novaliches', 1),
  ('2425', 'NBS SM Caloocan', 1),
  ('2293', 'NBS SM Cebu', 1),
  ('2288', 'NBS Ayala Cebu', 1),
  ('2434', 'NBS Ayala Trinoma', 1),
  ('2436', 'NBS Quezon Avenue', 1),
  ('2259', 'NBS SM Southmall', 1),
  ('2461', 'NBS Podium', 1),
  ('2415', 'NBS One BHS', 1),
  ('4209', 'PB Art Bar Serendra', 1),
  ('4225', 'PB Art Bar SM Aura', 1),
  ('4215', 'PB Art Bar Quezon Avenue', 1),
  ('4223', 'PB Art Bar SM North Edsa', 1),
  ('4216', 'PB Art Bar Rockwell', 1),
  ('4200', 'PB Art Bar Alabang', 1),
  ('4218', 'PB Art Bar SM Baguio', 1),
  ('4221', 'PB Art Bar Ayala Cebu', 1),
  ('4220', 'PB Art Bar SM Cebu', 1),
  ('4207', 'PB Kids Ink Trinoma', 1),
  ('4212', 'PB Kids Ink Podium', 1),
  ('4226', 'PB Kids Ink SM Southmall', 1),
  ('2446', 'NBS Quad Alpha', 1),
  ('2459', 'NBS SM Light', 1),
  ('2378', 'NBS Starmall Shaw', 1),
  ('2460', 'NBS Estancia', 1),
  ('2243', 'NBS C. Raymundo', 1),
  ('2363', 'NBS SM East Ortigas', 1),
  ('2327', 'NBS Venice Grand Canal', 1),
  ('2328', 'NBS Uptown BGC', 1),
  ('2337', 'NBS Vista Mall Taguig', 1),
  ('2421', 'NBS SM Hypermarket FTI', 1),
  ('2435', 'NBS Fisher Mall', 1),
  ('2443', 'NBS E Rodriguez', 1),
  ('2228', 'NBS Northridge Plaza', 1),
  ('2231', 'NBS SM Novaliches', 1),
  ('2375', 'NBS Ayala Cloverleaf', 1),
  ('2437', 'NBS Victory Mall Caloocan', 1),
  ('2335', 'NBS SM Sangandaan', 1),
  ('2411', 'NBS SM Grand Central', 1),
  ('2226', 'NBS Malabon Citisquare', 1),
  ('2227', 'NBS SM Valenzuela', 1),
  ('2468', 'NBS National Every Gaisano Capital Binangonan', 1),
  ('2405', 'NBS SM Mindpro', 1),
  ('2474', 'NBS National Everyday Lima', 1),
  ('4228', 'PB Art Bar Opus', 1),
  ('2470', 'NBS National Everyday SM Iloilo Terminal Market', 1),
  ('888', 'Wiggle Wiggle', 1),
  ('2466', 'NBS WM Batangas', 1),
  ('2467', 'NBS National Everyday Supima', 1),
  ('2476', 'NATIONAL EVERYDAY GAISANO SURIGAO', 1),
  ('2484', 'NBS Rob Dumaguete', 1)
ON DUPLICATE KEY UPDATE name = VALUES(name), is_active = VALUES(is_active);

-- 2. Users Table (Trainees, Branch Admins, Super Admins)
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(64) PRIMARY KEY,
  full_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  contact_no VARCHAR(32) NOT NULL,
  branch_code VARCHAR(32) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('trainee', 'branch_admin', 'super_admin', 'hr') NOT NULL DEFAULT 'trainee',
  status ENUM('pending', 'active', 'rejected', 'deactivated') NOT NULL DEFAULT 'pending',
  rejection_reason VARCHAR(255) NULL,
  employee_id VARCHAR(64) NULL,
  pos_username VARCHAR(32) NULL,
  pos_password VARCHAR(64) NULL,
  access_expires_at DATETIME NULL,
  suspended_from DATETIME NULL,
  suspended_until DATETIME NULL,
  disabled_reason VARCHAR(255) NULL,
  exam_attempt_limit INT NULL DEFAULT NULL,
  failed_login_count INT NOT NULL DEFAULT 0,
  locked_until DATETIME NULL,
  last_login_at DATETIME NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_users_email (email),
  INDEX idx_users_branch (branch_code),
  INDEX idx_users_status (status),
  INDEX idx_users_role (role),
  CONSTRAINT fk_users_branch FOREIGN KEY (branch_code) REFERENCES branches(code) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Authenticated Sessions Table (SHA-256 token hashing)
CREATE TABLE IF NOT EXISTS sessions (
  token_hash VARCHAR(64) PRIMARY KEY,
  user_id VARCHAR(64) NOT NULL,
  expires_at DATETIME NOT NULL,
  user_agent VARCHAR(255) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_sessions_user (user_id),
  INDEX idx_sessions_expires (expires_at),
  CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Trainee Learning Progress Summary Table
CREATE TABLE IF NOT EXISTS user_progress (
  user_id VARCHAR(64) PRIMARY KEY,
  completed_lessons LONGTEXT NOT NULL,
  completed_modules LONGTEXT NOT NULL,
  last_active_lesson_id VARCHAR(64) NULL,
  last_active_module_id VARCHAR(64) NULL,
  certification_completed_at DATETIME NULL,
  certificate_id VARCHAR(64) NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_user_progress_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Normalized Lesson Completions Table (Detailed Analytics)
CREATE TABLE IF NOT EXISTS lesson_completions (
  user_id VARCHAR(64) NOT NULL,
  lesson_id VARCHAR(64) NOT NULL,
  module_id VARCHAR(64) NOT NULL,
  completed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, lesson_id),
  INDEX idx_lc_module (module_id),
  INDEX idx_lc_completed_at (completed_at),
  CONSTRAINT fk_lc_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Scenario & Assessment Attempt Records
CREATE TABLE IF NOT EXISTS scenario_attempts (
  id VARCHAR(64) PRIMARY KEY,
  user_id VARCHAR(64) NOT NULL,
  scenario_id VARCHAR(64) NOT NULL,
  scenario_title VARCHAR(255) NOT NULL,
  score INT NOT NULL,
  passed TINYINT(1) NOT NULL DEFAULT 0,
  steps_completed INT NOT NULL,
  total_steps INT NOT NULL,
  hints_used INT DEFAULT 0,
  time_spent_seconds INT DEFAULT 0,
  mistakes LONGTEXT NULL,
  case_results LONGTEXT NULL,
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_sa_user (user_id),
  INDEX idx_sa_scenario (scenario_id),
  INDEX idx_sa_timestamp (timestamp),
  CONSTRAINT fk_sa_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Global Application Settings
CREATE TABLE IF NOT EXISTS app_settings (
  setting_key VARCHAR(64) PRIMARY KEY,
  setting_value TEXT NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seed default global settings
INSERT INTO app_settings (setting_key, setting_value) VALUES
  ('default_access_days', '30'),
  ('single_session_enabled', 'false'),
  ('default_exam_attempts', '3'),
  ('auto_disable_inactivity_days', '60')
ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value);

-- 8. Admin Audit Log Table
CREATE TABLE IF NOT EXISTS audit_log (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  actor_id VARCHAR(64) NULL,
  action VARCHAR(64) NOT NULL,
  target_user_id VARCHAR(64) NULL,
  details LONGTEXT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_audit_actor (actor_id),
  INDEX idx_audit_target (target_user_id),
  INDEX idx_audit_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Safe migration for existing databases
ALTER TABLE users ADD COLUMN IF NOT EXISTS pos_username VARCHAR(32) NULL AFTER employee_id;
ALTER TABLE users ADD COLUMN IF NOT EXISTS pos_password VARCHAR(64) NULL AFTER pos_username;
ALTER TABLE users MODIFY COLUMN role ENUM('trainee', 'branch_admin', 'super_admin', 'hr') NOT NULL DEFAULT 'trainee';

-- Past 5/7 Practical Exam Migration
UPDATE scenario_attempts
SET passed = 1
WHERE scenario_id = 'exam-practical'
  AND passed = 0
  AND score >= 70
  AND steps_completed >= 5;

-- Retroactive Certification Backfill
UPDATE user_progress up
JOIN (
  SELECT user_id, MAX(timestamp) AS passed_at
  FROM scenario_attempts
  WHERE scenario_id = 'exam-practical' AND passed = 1
  GROUP BY user_id
) sa ON up.user_id = sa.user_id
JOIN (
  SELECT user_id, COUNT(DISTINCT lesson_id) AS lesson_cnt
  FROM lesson_completions
  GROUP BY user_id
  HAVING lesson_cnt >= 19
) lc ON up.user_id = lc.user_id
SET
  up.certification_completed_at = COALESCE(up.certification_completed_at, sa.passed_at),
  up.certificate_id = COALESCE(up.certificate_id, CONCAT('NBS-', YEAR(sa.passed_at), '-', UPPER(LEFT(REPLACE(UUID(), '-', ''), 8))))
WHERE up.certification_completed_at IS NULL OR up.certificate_id IS NULL;
