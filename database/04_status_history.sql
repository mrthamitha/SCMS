USE complaint_management;

CREATE TABLE IF NOT EXISTS status_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  complaint_id INT NOT NULL,
  old_status ENUM('SUBMITTED','ASSIGNED','IN_PROGRESS','RESOLVED','VERIFIED_CLOSED') NULL,
  new_status ENUM('SUBMITTED','ASSIGNED','IN_PROGRESS','RESOLVED','VERIFIED_CLOSED') NOT NULL,
  changed_by INT UNSIGNED NULL,
  note TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_status_history_complaint (complaint_id, created_at),
  CONSTRAINT fk_status_history_complaint
    FOREIGN KEY (complaint_id) REFERENCES complaints(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_status_history_user
    FOREIGN KEY (changed_by) REFERENCES users(id)
    ON DELETE SET NULL
);