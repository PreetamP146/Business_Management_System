package models

import "time"

// Investment is capital put into a business. Entered manually (not derived from invoices).
type Investment struct {
	ID         uint      `gorm:"primaryKey" json:"id"`
	BusinessID uint      `gorm:"index;not null" json:"business_id"`
	Business   *Business `json:"business,omitempty"`
	Title      string    `gorm:"size:200;not null" json:"title"`
	Category   string    `gorm:"size:60;not null" json:"category"` // Land, Building, Equipment, Livestock, Working Capital, Other
	Amount     float64   `gorm:"type:numeric(14,2);not null" json:"amount"`
	InvestedOn time.Time `gorm:"type:date;index;not null" json:"invested_on"`
	Source     string    `gorm:"size:60" json:"source"` // Own funds, Loan, Govt scheme, Partner
	Notes      string    `gorm:"size:500" json:"notes"`
	CreatedAt  time.Time `json:"created_at"`
}
