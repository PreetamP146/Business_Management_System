package models

import "time"

type Loan struct {
	ID           uint          `gorm:"primaryKey" json:"id"`
	BusinessID   *uint         `gorm:"index" json:"business_id"` // nil = group level
	Business     *Business     `json:"business,omitempty"`
	Lender       string        `gorm:"size:150;not null" json:"lender"`
	LoanType     string        `gorm:"size:60;not null" json:"loan_type"` // Term loan, KCC, Equipment, Personal, Other
	Principal    float64       `gorm:"type:numeric(14,2);not null" json:"principal"`
	InterestRate float64       `gorm:"type:numeric(5,2);not null" json:"interest_rate"` // % per annum
	TenureMonths int           `json:"tenure_months"`
	EMI          float64       `gorm:"type:numeric(14,2)" json:"emi"`
	StartDate    time.Time     `gorm:"type:date;not null" json:"start_date"`
	Status       string        `gorm:"size:12;default:active" json:"status"` // active | closed
	Notes        string        `gorm:"size:500" json:"notes"`
	Payments     []LoanPayment `gorm:"constraint:OnDelete:CASCADE" json:"payments,omitempty"`
	CreatedAt    time.Time     `json:"created_at"`
}

type LoanPayment struct {
	ID            uint      `gorm:"primaryKey" json:"id"`
	LoanID        uint      `gorm:"index;not null" json:"loan_id"`
	PaidOn        time.Time `gorm:"type:date;not null" json:"paid_on"`
	PrincipalPaid float64   `gorm:"type:numeric(14,2);not null" json:"principal_paid"`
	InterestPaid  float64   `gorm:"type:numeric(14,2);not null" json:"interest_paid"`
	Notes         string    `gorm:"size:200" json:"notes"`
}
