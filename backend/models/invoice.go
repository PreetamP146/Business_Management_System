package models

import "time"

const (
	InvoiceSale     = "sale"     // money coming in  -> revenue in P&L
	InvoicePurchase = "purchase" // money going out  -> expense in P&L
)

type Invoice struct {
	ID         uint          `gorm:"primaryKey" json:"id"`
	BusinessID uint          `gorm:"index;not null" json:"business_id"`
	Business   *Business     `json:"business,omitempty"`
	Type       string        `gorm:"size:10;index;not null" json:"type"`
	InvoiceNo  string        `gorm:"size:40;uniqueIndex;not null" json:"invoice_no"`
	PartyName  string        `gorm:"size:150;not null" json:"party_name"`
	Category   string        `gorm:"size:60;not null" json:"category"`
	IssueDate  time.Time     `gorm:"type:date;index;not null" json:"issue_date"`
	DueDate    *time.Time    `gorm:"type:date" json:"due_date"`
	GSTPercent float64       `gorm:"type:numeric(5,2);default:0" json:"gst_percent"`
	Subtotal   float64       `gorm:"type:numeric(14,2);not null" json:"subtotal"` // excl. GST — this is what P&L uses
	Tax        float64       `gorm:"type:numeric(14,2);not null" json:"tax"`
	Total      float64       `gorm:"type:numeric(14,2);not null" json:"total"`
	Status     string        `gorm:"size:12;index;default:unpaid" json:"status"` // unpaid | paid | cancelled
	PaidOn     *time.Time    `gorm:"type:date" json:"paid_on"`
	Notes      string        `gorm:"size:500" json:"notes"`
	Items      []InvoiceItem `gorm:"constraint:OnDelete:CASCADE" json:"items,omitempty"`
	CreatedAt  time.Time     `json:"created_at"`
	UpdatedAt  time.Time     `json:"updated_at"`
}

type InvoiceItem struct {
	ID          uint    `gorm:"primaryKey" json:"id"`
	InvoiceID   uint    `gorm:"index;not null" json:"invoice_id"`
	Description string  `gorm:"size:200;not null" json:"description"`
	Quantity    float64 `gorm:"type:numeric(12,3);not null" json:"quantity"`
	Unit        string  `gorm:"size:20" json:"unit"`
	Rate        float64 `gorm:"type:numeric(14,2);not null" json:"rate"`
	Amount      float64 `gorm:"type:numeric(14,2);not null" json:"amount"`
}
