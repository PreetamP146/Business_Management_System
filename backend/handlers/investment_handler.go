package handlers

import (
	"strings"

	"business-management-system/models"
	"github.com/gofiber/fiber/v2"
	"gorm.io/gorm"
)

// InvestmentHandler: capital entered manually by the owner.
type InvestmentHandler struct{ db *gorm.DB }

func NewInvestmentHandler(db *gorm.DB) *InvestmentHandler { return &InvestmentHandler{db: db} }

func validateInvestment(in *models.Investment) string {
	in.Title, in.Category = strings.TrimSpace(in.Title), strings.TrimSpace(in.Category)
	switch {
	case in.BusinessID == 0:
		return "business is required"
	case in.Title == "" || in.Category == "":
		return "title and category are required"
	case in.Amount <= 0:
		return "amount must be greater than 0"
	case in.InvestedOn.IsZero():
		return "date is required"
	}
	return ""
}

func (h *InvestmentHandler) List(c *fiber.Ctx) error {
	q := scopeBusiness(c, h.db.Preload("Business").Order("invested_on DESC, id DESC"), "business_id")
	var list []models.Investment
	if err := q.Find(&list).Error; err != nil {
		return serverError(c, err)
	}
	return c.JSON(list)
}

func (h *InvestmentHandler) Create(c *fiber.Ctx) error {
	var in models.Investment
	if err := c.BodyParser(&in); err != nil {
		return badRequest(c, "invalid request body")
	}
	in.ID, in.Business = 0, nil
	if msg := validateInvestment(&in); msg != "" {
		return badRequest(c, msg)
	}
	if err := h.db.Create(&in).Error; err != nil {
		return serverError(c, err)
	}
	return c.Status(fiber.StatusCreated).JSON(in)
}

func (h *InvestmentHandler) Update(c *fiber.Ctx) error {
	id, err := idParam(c)
	if err != nil {
		return badRequest(c, err.Error())
	}
	var existing models.Investment
	if err := h.db.First(&existing, id).Error; err != nil {
		return serverError(c, err)
	}
	var in models.Investment
	if err := c.BodyParser(&in); err != nil {
		return badRequest(c, "invalid request body")
	}
	in.ID, in.Business, in.CreatedAt = id, nil, existing.CreatedAt
	if msg := validateInvestment(&in); msg != "" {
		return badRequest(c, msg)
	}
	if err := h.db.Save(&in).Error; err != nil {
		return serverError(c, err)
	}
	return c.JSON(in)
}

func (h *InvestmentHandler) Delete(c *fiber.Ctx) error {
	id, err := idParam(c)
	if err != nil {
		return badRequest(c, err.Error())
	}
	if err := h.db.Delete(&models.Investment{}, id).Error; err != nil {
		return serverError(c, err)
	}
	return c.SendStatus(fiber.StatusNoContent)
}
