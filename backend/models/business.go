package models

import "time"

// Business is one company/unit under Maharana Group.
type Business struct {
	ID        uint      `gorm:"primaryKey" json:"id"`
	Code      string    `gorm:"size:20;uniqueIndex;not null" json:"code"` // used in invoice numbers
	Name      string    `gorm:"size:150;not null" json:"name"`
	Kind      string    `gorm:"size:40;not null" json:"kind"` // fish_farm, chicken_farm, rice_mill, tractors
	Tagline   string    `gorm:"size:200" json:"tagline"`
	CreatedAt time.Time `json:"created_at"`
}
