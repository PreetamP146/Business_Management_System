package models

import "time"

// GovtScheme tracks a government subsidy/grant/loan scheme and the money actually received under it.
type GovtScheme struct {
	ID               uint            `gorm:"primaryKey" json:"id"`
	BusinessID       *uint           `gorm:"index" json:"business_id"`
	Business         *Business       `json:"business,omitempty"`
	Name             string          `gorm:"size:200;not null" json:"name"` // e.g. PMMSY, PM-KUSUM
	Department       string          `gorm:"size:150" json:"department"`
	SchemeType       string          `gorm:"size:30;not null" json:"scheme_type"` // subsidy | grant | loan | insurance
	ApplicationNo    string          `gorm:"size:80" json:"application_no"`
	AppliedOn        *time.Time      `gorm:"type:date" json:"applied_on"`
	AmountSanctioned float64         `gorm:"type:numeric(14,2);not null" json:"amount_sanctioned"`
	Status           string          `gorm:"size:20;default:applied" json:"status"` // applied | sanctioned | received | rejected
	Notes            string          `gorm:"size:500" json:"notes"`
	Receipts         []SchemeReceipt `gorm:"foreignKey:SchemeID;constraint:OnDelete:CASCADE" json:"receipts,omitempty"`
	CreatedAt        time.Time       `json:"created_at"`
}

type SchemeReceipt struct {
	ID         uint      `gorm:"primaryKey" json:"id"`
	SchemeID   uint      `gorm:"index;not null" json:"scheme_id"`
	ReceivedOn time.Time `gorm:"type:date;not null" json:"received_on"`
	Amount     float64   `gorm:"type:numeric(14,2);not null" json:"amount"`
	Reference  string    `gorm:"size:120" json:"reference"`
}
