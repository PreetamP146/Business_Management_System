package models

import "time"

// Document is metadata for an uploaded file; the bytes live under UPLOAD_DIR.
type Document struct {
	ID         uint       `gorm:"primaryKey" json:"id"`
	BusinessID *uint      `gorm:"index" json:"business_id"`
	Business   *Business  `json:"business,omitempty"`
	Title      string     `gorm:"size:200;not null" json:"title"`
	Category   string     `gorm:"size:40;not null;index" json:"category"` // License, Agreement, Loan, Scheme, Invoice, Tax, Other
	FileName   string     `gorm:"size:255;not null" json:"file_name"`
	StoredName string     `gorm:"size:100;not null" json:"-"`
	MimeType   string     `gorm:"size:120" json:"mime_type"`
	SizeBytes  int64      `json:"size_bytes"`
	ExpiryDate *time.Time `gorm:"type:date;index" json:"expiry_date"`
	Notes      string     `gorm:"size:500" json:"notes"`
	UploadedBy uint       `json:"uploaded_by"`
	CreatedAt  time.Time  `json:"created_at"`
}
